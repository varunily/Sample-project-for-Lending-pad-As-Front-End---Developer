import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'formatDate',
    pure: true,
    standalone: true
})
export class FormatDatePipe implements PipeTransform {
    transform(value: Date): string {
        const mm   = String(value.getMonth() + 1).padStart(2, '0');
        const dd   = String(value.getDate()).padStart(2, '0');
        const yyyy = value.getFullYear();
        return `${mm}/${dd}/${yyyy}`;
    }
}
