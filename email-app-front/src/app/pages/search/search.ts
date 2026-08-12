import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface SearchFilter {
  query: string;
  from?: string | null;
  to?: string | null;
  subject?: string | null;
}

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search.html'
})
export class SearchComponent {
  searchWord: string = '';
  filterFrom: string | null = null;
  filterTo: string | null = null;
  filterSubject: string | null = null;

  @Output() searchEvent = new EventEmitter<SearchFilter>();

  showFilters: boolean = false;

  toggleFilters() {
    this.showFilters = !this.showFilters;
    //if (!this.showFilters) {
    //    this.filterFrom = null;
    //    this.filterTo = null;
    //    this.filterSubject = null;
    //}
  }

  search() {
    const searchData: SearchFilter = {
      query: this.searchWord.trim(),
      from: this.filterFrom?.trim() || null,
      to: this.filterTo?.trim() || null,
      subject: this.filterSubject?.trim() || null,
    };

    if (searchData.query === '' && !searchData.from && !searchData.to && !searchData.subject) {
      alert('Please enter a search term or filter criteria.');
      return;
    }
    
    this.searchEvent.emit(searchData);
  }
}
