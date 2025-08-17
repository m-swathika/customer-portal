import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

interface PaymentAgingData {
  BELNR: string;
  BUKRS: string;
  GJAHR: string;
  BUDAT: string;
  BLDAT: string;
  ZFBDT: string;
  WRBTR: string;
  DMBTR: string;
  AUGBL: string;
  AUGDT: string;
  SHKZG: string;
  BSCHL: string;
  HKONT: string;
}

interface PaymentAgingResponse {
  Envelope: {
    Body: {
      ZFM_CUST_PAY_AGE_SWAResponse: {
        ET_PAYMENTAGING_DATA: {
          item: PaymentAgingData[];
        };
      };
    };
  };
}

@Component({
  selector: 'app-payments-aging',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './payments-aging.html',
  styleUrl: './payments-aging.scss'
})
export class PaymentsAging implements OnInit {
  paymentData: PaymentAgingData[] = [];
  loading = false;
  error = '';
  totalAmount = 0;
  totalCount = 0;
  selectedFilter = 'all';
  searchTerm = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadPaymentData();
  }

  loadPaymentData() {
    this.loading = true;
    this.error = '';
    
    const customerId = localStorage.getItem('customerId') || '';
    
    this.http.post<PaymentAgingResponse>('http://localhost:3000/custpayage', {
      username: customerId
    }).subscribe({
      next: (response) => {
        console.log('Payment aging response:', response);
        
        if (response?.Envelope?.Body?.ZFM_CUST_PAY_AGE_SWAResponse?.ET_PAYMENTAGING_DATA?.item) {
          this.paymentData = response.Envelope.Body.ZFM_CUST_PAY_AGE_SWAResponse.ET_PAYMENTAGING_DATA.item;
          this.calculateTotals();
        } else {
          this.paymentData = [];
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Payment aging error:', err);
        this.error = 'Failed to load payment data';
        this.loading = false;
      }
    });
  }

  calculateTotals() {
    this.totalAmount = this.paymentData.reduce((sum, item) => {
      return sum + parseFloat(item.WRBTR || '0');
    }, 0);
    this.totalCount = this.paymentData.length;
  }

  getFilteredData(): PaymentAgingData[] {
    let filtered = this.paymentData;

    // Apply search filter
    if (this.searchTerm) {
      filtered = filtered.filter(item => 
        item.BELNR?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.BUDAT?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        item.WRBTR?.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (this.selectedFilter === 'paid') {
      filtered = filtered.filter(item => item.AUGBL && item.AUGBL.trim() !== '');
    } else if (this.selectedFilter === 'unpaid') {
      filtered = filtered.filter(item => !item.AUGBL || item.AUGBL.trim() === '');
    }

    return filtered;
  }

  formatDate(dateStr: string): string {
    if (!dateStr || dateStr === '0000-00-00') return 'N/A';
    return new Date(dateStr).toLocaleDateString();
  }

  formatAmount(amount: string): string {
    const num = parseFloat(amount || '0');
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  getStatusBadge(item: PaymentAgingData): { text: string; class: string } {
    if (item.AUGBL && item.AUGBL.trim() !== '') {
      return { text: 'Paid', class: 'status-paid' };
    } else {
      return { text: 'Unpaid', class: 'status-unpaid' };
    }
  }

  getAgingDays(dueDate: string): number {
    if (!dueDate || dueDate === '0000-00-00') return 0;
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = today.getTime() - due.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  getAgingClass(days: number): string {
    if (days <= 0) return 'aging-current';
    if (days <= 30) return 'aging-30';
    if (days <= 60) return 'aging-60';
    if (days <= 90) return 'aging-90';
    return 'aging-over90';
  }

  get unpaidCount(): number {
    return this.paymentData.filter(item => !item.AUGBL || item.AUGBL.trim() === '').length;
  }

  get paidCount(): number {
    return this.paymentData.filter(item => item.AUGBL && item.AUGBL.trim() !== '').length;
  }
} 