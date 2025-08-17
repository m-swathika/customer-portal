import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { SideMenu } from './shared/side-menu/side-menu';
import { CommonModule, Location } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, SideMenu],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('customer-portal');
  private router = inject(Router);
  private location = inject(Location);

  isLoginPage() {
    return this.router.url === '/' || this.router.url === '';
  }

  isNoSidebarPage() {
    return this.router.url === '/' || this.router.url === '' || this.router.url === '/home';
  }

  showHomeButton() {
    return [
      '/inquiry-data',
      '/sale-order-data',
      '/list-of-delivery',
      '/invoice-details',
      '/payments-aging',
      '/credit-debit-memo',
      '/overall-sales',
    ].includes(this.router.url);
  }

  showBackButton() {
    return !this.isNoSidebarPage();
  }

  goBack() {
    this.location.back();
  }

  goHome() {
    this.router.navigate(['/home']);
  }

  logout() {
    this.router.navigate(['/']);
  }
}
