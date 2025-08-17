import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SummaryCard {
  title: string;
  value: string | number;
  subtitle?: string;
  color: 'blue' | 'green' | 'red' | 'orange' | 'purple';
  icon?: string;
}

@Component({
  selector: 'app-summary-cards',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="summary-cards-container">
      <div 
        *ngFor="let card of cards" 
        class="summary-card"
        [ngClass]="'card-' + card.color"
      >
        <div class="card-content">
          <div class="card-title">{{ card.title }}</div>
          <div class="card-value">{{ card.value }}</div>
          <div *ngIf="card.subtitle" class="card-subtitle">{{ card.subtitle }}</div>
        </div>
        <div *ngIf="card.icon" class="card-icon">{{ card.icon }}</div>
      </div>
    </div>
  `,
  styles: [`
    .summary-cards-container {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin: 2rem 0;
    }

    .summary-card {
      position: relative;
      background: #fff;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      border-left: 4px solid;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      overflow: hidden;
    }

    .summary-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .card-blue {
      border-left-color: #3b82f6;
    }

    .card-green {
      border-left-color: #10b981;
    }

    .card-red {
      border-left-color: #ef4444;
    }

    .card-orange {
      border-left-color: #f59e0b;
    }

    .card-purple {
      border-left-color: #8b5cf6;
    }

    .card-content {
      position: relative;
      z-index: 2;
    }

    .card-title {
      font-size: 0.875rem;
      font-weight: 500;
      color: #6b7280;
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .card-value {
      font-size: 2rem;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 0.25rem;
    }

    .card-subtitle {
      font-size: 0.875rem;
      color: #6b7280;
      font-weight: 500;
    }

    .card-icon {
      position: absolute;
      top: 1rem;
      right: 1rem;
      font-size: 2rem;
      opacity: 0.1;
      z-index: 1;
    }

    @media (max-width: 768px) {
      .summary-cards-container {
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
      }

      .summary-card {
        padding: 1rem;
      }

      .card-value {
        font-size: 1.5rem;
      }
    }
  `]
})
export class SummaryCards {
  @Input() cards: SummaryCard[] = [];
} 