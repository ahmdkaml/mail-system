import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sort',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sort.html',
})
export class SortComponent {
 @Output() sortChanged = new EventEmitter<'default' | 'priority'>();

  onSelectChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as
      | 'default'
      | 'priority';

    this.sortChanged.emit(value);
  }
}
