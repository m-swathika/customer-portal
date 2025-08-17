import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './side-menu.html',
  styleUrl: './side-menu.scss'
})
export class SideMenu {
  @Input() showFullMenu = false;

  dashboardOpen = false;
  financialOpen = false;

  private router = inject(Router);
  private location = inject(Location);
  get currentRoute() {
    return this.router.url;
  }

  // Immediate pages to home
  isBackPage() {
    return ['/customer-profile', '/dashboard', '/financial-sheet'].includes(this.currentRoute);
  }

  // Subpages
  isHomePage() {
    return [
      '/inquiry-data',
      '/sale-order-data',
      '/list-of-delivery',
      '/invoice-details',
      '/payments-aging',
      '/credit-debit-memo',
      '/overall-sales',
    ].includes(this.currentRoute);
  }

  goBack() {
    this.location.back();
  }

  goHome() {
    this.router.navigate(['/home']);
  }

  toggleDashboard() {
    this.dashboardOpen = !this.dashboardOpen;
  }

  toggleFinancial() {
    this.financialOpen = !this.financialOpen;
  }
}
