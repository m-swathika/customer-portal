import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  tiles = [
    { 
      title: 'Inquiry Data', 
      icon: '❓', 
      route: '/inquiry-data',
      description: 'View and manage your product inquiries',
      badge: '12'
    },
    { 
      title: 'Sales Order Data', 
      icon: '📝', 
      route: '/sale-order-data',
      description: 'Track your sales orders and status',
      badge: '18'
    },
    { 
      title: 'List of Delivery', 
      icon: '🚚', 
      route: '/list-of-delivery',
      description: 'Monitor delivery status and tracking',
      badge: '45'
    },
  ];

  constructor(private router: Router) {}

  onTileClick(tile: any) {
    if (tile.route) {
      this.router.navigate([tile.route]);
    }
  }
} 