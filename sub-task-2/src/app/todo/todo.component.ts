import {
    ChangeDetectionStrategy,
    Component,
    OnInit,
    computed,
    inject,
    signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';

import { TodoService } from './services/todo.service';
import { FormatDatePipe } from './pipes/format-date.pipe';

@Component({
    selector: 'app-todo',
    standalone: true,
    imports: [FormsModule, NgTemplateOutlet, FormatDatePipe],
    templateUrl: './todo.component.html',
    styleUrl: './todo.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [TodoService]
})
export class TodoComponent implements OnInit {
    private todoService = inject(TodoService);

    readonly filterFromStr = signal('');
    readonly filterToStr   = signal('');
    readonly filterFrom    = signal<Date | null>(null);
    readonly filterTo      = signal<Date | null>(null);
    readonly sortCol       = signal<'title' | 'createdAt'>('createdAt');
    readonly sortDir       = signal<'asc' | 'desc'>('desc');
    readonly editingId     = signal<number | null>(null);
    readonly sidebarDescription = signal('');
    readonly isMobileFilterOpen = signal(false);
    readonly isLoading     = signal(true);
    readonly loadError     = signal(false);

    readonly displayTodos = computed(() => {
        let list = this.todoService.todos();
        const from = this.filterFrom();
        const to   = this.filterTo();

        if (from) list = list.filter(t => t.createdAt >= from);
        if (to)   list = list.filter(t => t.createdAt <= to);

        const col = this.sortCol();
        const dir = this.sortDir();

        return [...list].sort((a, b) => {
            let av: string | number;
            let bv: string | number;

            if (col === 'title') {
                av = a.title.toLowerCase();
                bv = b.title.toLowerCase();
            } else {
                av = a.createdAt.getTime();
                bv = b.createdAt.getTime();
            }

            if (av < bv) return dir === 'asc' ? -1 : 1;
            if (av > bv) return dir === 'asc' ? 1 : -1;
            return 0;
        });
    });

    ngOnInit(): void {
        this.todoService.loadTodos().subscribe({
            next: () => this.isLoading.set(false),
            error: () => {
                this.isLoading.set(false);
                this.loadError.set(true);
            }
        });
    }

    applyFilter(): void {
        const from = this.parseDate(this.filterFromStr());
        const to   = this.parseDate(this.filterToStr());

        if (this.filterFromStr() && !from) return;
        if (this.filterToStr() && !to) return;

        this.filterFrom.set(from);
        this.filterTo.set(to ? new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59, 999) : null);
    }

    resetFilter(): void {
        this.filterFromStr.set('');
        this.filterToStr.set('');
        this.filterFrom.set(null);
        this.filterTo.set(null);
    }

    toggleSort(col: 'title' | 'createdAt'): void {
        if (this.sortCol() === col) {
            this.sortDir.update(d => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            this.sortCol.set(col);
            this.sortDir.set('asc');
        }
    }

    toggleComplete(id: number): void {
        const todo = this.todoService.todos().find(t => t.id === id);
        if (!todo) return;
        this.todoService.updateTodo(id, { completed: !todo.completed });
    }

    deleteTodo(id: number): void {
        this.todoService.deleteTodo(id);
        if (this.editingId() === id) this.closeSidebar();
    }

    openSidebar(id: number): void {
        const todo = this.todoService.todos().find(t => t.id === id);
        if (!todo) return;
        this.editingId.set(id);
        this.sidebarDescription.set(todo.description);
    }

    closeSidebar(): void {
        this.editingId.set(null);
        this.sidebarDescription.set('');
    }

    saveSidebar(): void {
        const id = this.editingId();
        if (id === null) return;
        this.todoService.updateTodo(id, { description: this.sidebarDescription() });
        this.closeSidebar();
    }

    openMobileFilter(): void {
        this.isMobileFilterOpen.set(true);
    }

    closeMobileFilter(): void {
        this.isMobileFilterOpen.set(false);
    }

    private parseDate(str: string): Date | null {
        if (!str || str.trim() === '') return null;
        const parts = str.trim().split('/');
        if (parts.length !== 3) return null;
        const [mm, dd, yyyy] = parts;
        const date = new Date(`${yyyy}-${mm}-${dd}`);
        if (isNaN(date.getTime())) return null;
        return date;
    }
}
