import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  type: 'text' | 'select' | 'date' | 'number';
  label: string;
  key: string;
  options?: FilterOption[];
  placeholder?: string;
}

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filter-panel">
      <div class="filter-header">
        <h3>Filters</h3>
        <button 
          *ngIf="hasActiveFilters()" 
          class="clear-filters-btn"
          (click)="clearFilters()"
        >
          Clear All
        </button>
      </div>
      
      <div class="filter-controls">
        <div 
          *ngFor="let filter of filters" 
          class="filter-group"
        >
          <label [for]="filter.key">{{ filter.label }}</label>
          
          <!-- Text Input -->
          <input 
            *ngIf="filter.type === 'text'"
            [id]="filter.key"
            type="text"
            [placeholder]="filter.placeholder || 'Enter ' + filter.label.toLowerCase()"
            [(ngModel)]="filterValues[filter.key]"
            (input)="onFilterChange()"
            class="filter-input"
          >
          
          <!-- Select Dropdown -->
          <select 
            *ngIf="filter.type === 'select'"
            [id]="filter.key"
            [(ngModel)]="filterValues[filter.key]"
            (change)="onFilterChange()"
            class="filter-select"
          >
            <option value="">All {{ filter.label }}</option>
            <option 
              *ngFor="let option of filter.options" 
              [value]="option.value"
            >
              {{ option.label }}
            </option>
          </select>
          
          <!-- Date Input -->
          <input 
            *ngIf="filter.type === 'date'"
            [id]="filter.key"
            type="date"
            [(ngModel)]="filterValues[filter.key]"
            (change)="onFilterChange()"
            class="filter-input"
          >
          
          <!-- Number Input -->
          <input 
            *ngIf="filter.type === 'number'"
            [id]="filter.key"
            type="number"
            [placeholder]="filter.placeholder || 'Enter ' + filter.label.toLowerCase()"
            [(ngModel)]="filterValues[filter.key]"
            (input)="onFilterChange()"
            class="filter-input"
          >
        </div>
      </div>
      
      <div class="filter-summary" *ngIf="hasActiveFilters()">
        <span class="active-filters-label">Active Filters:</span>
        <span 
          *ngFor="let filter of getActiveFilters()" 
          class="filter-tag"
        >
          {{ filter.label }}: {{ filter.value }}
          <button 
            class="remove-filter-btn"
            (click)="removeFilter(filter.key)"
          >
            ×
          </button>
        </span>
      </div>
    </div>
  `,
  styles: [`
    .filter-panel {
      background: #fff;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      margin-bottom: 2rem;
    }

    .filter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .filter-header h3 {
      margin: 0;
      color: #374151;
      font-size: 1.125rem;
      font-weight: 600;
    }

    .clear-filters-btn {
      background: #ef4444;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      font-size: 0.875rem;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .clear-filters-btn:hover {
      background: #dc2626;
    }

    .filter-controls {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .filter-group label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
    }

    .filter-input,
    .filter-select {
      padding: 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 0.5rem;
      font-size: 0.875rem;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .filter-input:focus,
    .filter-select:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .filter-summary {
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid #e5e7eb;
    }

    .active-filters-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #6b7280;
      margin-right: 1rem;
    }

    .filter-tag {
      display: inline-flex;
      align-items: center;
      background: #e0f2fe;
      color: #0369a1;
      padding: 0.25rem 0.75rem;
      border-radius: 1rem;
      font-size: 0.75rem;
      margin-right: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .remove-filter-btn {
      background: none;
      border: none;
      color: #0369a1;
      margin-left: 0.5rem;
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
    }

    .remove-filter-btn:hover {
      color: #dc2626;
    }

    @media (max-width: 768px) {
      .filter-controls {
        grid-template-columns: 1fr;
      }
      
      .filter-header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
      }
    }
  `]
})
export class FilterPanel {
  @Input() filters: FilterConfig[] = [];
  @Output() filterChange = new EventEmitter<any>();

  filterValues: { [key: string]: any } = {};

  onFilterChange() {
    this.filterChange.emit(this.filterValues);
  }

  clearFilters() {
    this.filterValues = {};
    this.onFilterChange();
  }

  removeFilter(key: string) {
    delete this.filterValues[key];
    this.onFilterChange();
  }

  hasActiveFilters(): boolean {
    return Object.keys(this.filterValues).some(key => 
      this.filterValues[key] !== null && 
      this.filterValues[key] !== undefined && 
      this.filterValues[key] !== ''
    );
  }

  getActiveFilters(): Array<{key: string, label: string, value: any}> {
    return Object.keys(this.filterValues)
      .filter(key => 
        this.filterValues[key] !== null && 
        this.filterValues[key] !== undefined && 
        this.filterValues[key] !== ''
      )
      .map(key => ({
        key,
        label: this.filters.find(f => f.key === key)?.label || key,
        value: this.filterValues[key]
      }));
  }
} 