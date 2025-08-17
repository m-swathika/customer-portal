import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-financial-sheet',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './financial-sheet.html',
  styleUrl: './financial-sheet.scss'
})
export class FinancialSheet {
  tiles = [
    { 
      title: 'Invoice Details', 
      icon: '🧾', 
      route: '/invoice-details',
      description: 'View and manage your invoice information',
      badge: '24'
    },
    { 
      title: 'Payments and Aging', 
      icon: '⏳', 
      route: '/payments-aging',
      description: 'Track payment status and aging reports',
      badge: '8'
    },
    { 
      title: 'Credit/Debit Memo', 
      icon: '💳', 
      route: '/credit-debit-memo',
      description: 'Manage credit and debit memos',
      badge: '3'
    },
    { 
      title: 'Overall Sales Data', 
      icon: '📈', 
      route: '/overall-sales',
      description: 'Comprehensive sales analytics and reports',
      badge: 'New'
    },
  ];

  constructor(private router: Router) {}

  onTileClick(tile: any) {
    if (tile.route) {
      this.router.navigate([tile.route]);
    }
  }
} 