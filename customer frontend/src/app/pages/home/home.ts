import { Component, OnInit } from '@angular/core';
import { SideMenu } from '../../shared/side-menu/side-menu';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { SummaryCards, SummaryCard } from '../../shared/summary-cards/summary-cards';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SideMenu, HttpClientModule, SummaryCards],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  tiles = [
    { title: 'Customer Profile View', icon: '👤', route: '/customer-profile', description: 'View and manage your profile information' },
    { title: 'Customer Dashboard', icon: '📊', route: '/dashboard', description: 'Analytics and performance overview' },
    { title: 'Customer Financial Sheet', icon: '💰', route: '/financial-sheet', description: 'Financial reports and statements' },
  ];

  customerName: string = '';
  summaryCards: SummaryCard[] = [
    {
      title: 'WELCOME BACK',
      value: 'Customer Portal',
      color: 'purple',
      icon: '🏠'
    },
    {
      title: 'ACTIVE SESSIONS',
      value: '1',
      subtitle: 'Current session',
      color: 'green'
    },
    {
      title: 'LAST LOGIN',
      value: 'Today',
      subtitle: 'Successfully logged in',
      color: 'blue'
    },
    {
      title: 'SYSTEM STATUS',
      value: 'Online',
      subtitle: 'All systems operational',
      color: 'green'
    }
  ];

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    this.fetchCustomerName();
    this.updateWelcomeCard();
  }

  fetchCustomerName() {
    const customerId = localStorage.getItem('customerId');
    
    if (!customerId) {
      this.customerName = '';
      this.updateWelcomeCard();
      return;
    }

    console.log('Fetching customer profile for:', customerId);
    
    this.http.post<any>('http://localhost:3000/custprofile', { username: customerId }).subscribe({
      next: (res) => {
        console.log('Customer profile response:', res);
        
        let name = '';
        
        // Try different response structures
        if (res?.Envelope?.Body?.ZFM_CUST_PROFILE_SWAResponse?.ES_CUST_DATA?.CUST_NAME) {
          name = res.Envelope.Body.ZFM_CUST_PROFILE_SWAResponse.ES_CUST_DATA.CUST_NAME;
        } else if (res?.Envelope?.Body?.ZFM_CUST_PROFILE_SWAResponse?.ET_CUST_DATA?.CUST_NAME) {
          name = res.Envelope.Body.ZFM_CUST_PROFILE_SWAResponse.ET_CUST_DATA.CUST_NAME;
        } else if (res?.CUST_NAME) {
          name = res.CUST_NAME;
        } else {
          console.log('No customer name found in response');
          name = '';
        }
        
        this.customerName = name || '';
        this.updateWelcomeCard();
        console.log('Customer name set to:', this.customerName);
      },
      error: (err) => {
        console.error('Customer profile API Error:', err);
        this.customerName = '';
        this.updateWelcomeCard();
      }
    });
  }

  updateWelcomeCard() {
    if (this.customerName) {
      this.summaryCards[0] = {
        ...this.summaryCards[0],
        value: this.customerName,
        subtitle: 'Welcome to your portal'
      };
    }
  }

  onTileClick(tile: any) {
    if (tile.route) {
      this.router.navigate([tile.route]);
    }
  }
}
