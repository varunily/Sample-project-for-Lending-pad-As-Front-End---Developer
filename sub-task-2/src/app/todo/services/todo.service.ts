import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';

import { TodoBaseService } from './todo-base.service';
import { ITodo } from '../models/todo.interface';
import { ITodoResponse } from '../models/todo-response.interface';

@Injectable()
export class TodoService extends TodoBaseService {
    private http = inject(HttpClient);

    private readonly _todos = signal<ITodo[]>([]);
    readonly todos = this._todos.asReadonly();

    private readonly API_URL    = 'https://jsonplaceholder.typicode.com/todos?_limit=20';
    private readonly DATE_START = new Date('2025-01-01').getTime();
    private readonly DATE_END   = new Date('2025-07-01').getTime();

    loadTodos(): Observable<void> {
        return this.http.get<ITodoResponse[]>(this.API_URL).pipe(
            map(responses => responses.map(r => this.mapToITodo(r))),
            tap(todos => this.setTodos(todos)),
            map(() => void 0)
        );
    }

    private mapToITodo(response: ITodoResponse): ITodo {
        const ts = this.DATE_START + Math.random() * (this.DATE_END - this.DATE_START);
        return {
            id: response.id,
            title: response.title,
            completed: response.completed,
            createdAt: new Date(ts),
            description: ''
        };
    }

    setTodos(todos: ITodo[]): void {
        this._todos.set(todos);
    }

    addTodo(todo: ITodo): void {
        this._todos.update(list => [...list, todo]);
    }

    deleteTodo(id: number): void {
        this._todos.update(list => list.filter(t => t.id !== id));
    }

    updateTodo(id: number, changes: Partial<ITodo>): void {
        this._todos.update(list =>
            list.map(t => (t.id === id ? { ...t, ...changes } : t))
        );
    }
}
