import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

interface RawSalesOrderData {
  SALE_ORD_NO: string;
  ORD_DATE: string;
  CUST_NO: string;
  ORD_TYPE: string;
  ITEM_NO: string;
  MATERIAL_NO: string;
  ORD_QUANT: string;
  DELIVERY_DATE: string;
}

interface DisplaySalesOrderData {
  'Sales Order Number': string;
  'Order Date': string;
  'Customer Number': string;
  'Order Type': string;
  'Item Number': string;
  'Material Number': string;
  'Order Quantity': string;
  'Delivery Date': string;
}

@Component({
  selector: 'app-sale-order-data',
  standalone: true,
  templateUrl: './sale-order-data.html',
  styleUrl: './sale-order-data.scss',
  imports: [CommonModule, HttpClientModule]
})
export class SaleOrderData implements OnInit {
  salesOrderList: DisplaySalesOrderData[] = [];
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchSalesOrderData();
  }

  fetchSalesOrderData() {
    this.loading = true;
    this.error = '';
    const customerId = localStorage.getItem('customerId');
    this.http.post<any>('http://localhost:3000/custsalesorder', { username: customerId }).subscribe({
      next: (res) => {
        console.log('Raw sales order response:', res);
        const response = res?.Envelope?.Body?.ZFM_CUST_SALE_ORD_SWAResponse;
        let salesOrderData = response?.ET_SALES_DATA?.item || [];
        
        // Ensure salesOrderData is always an array
        const rawSalesOrderList = Array.isArray(salesOrderData) ? salesOrderData : [salesOrderData];
        
        // Transform the data to user-friendly format
        this.salesOrderList = rawSalesOrderList.map((order: RawSalesOrderData) => ({
          'Sales Order Number': order.SALE_ORD_NO || 'N/A',
          'Order Date': this.formatDate(order.ORD_DATE) || 'N/A',
          'Customer Number': order.CUST_NO || 'N/A',
          'Order Type': this.getOrderTypeDescription(order.ORD_TYPE) || 'N/A',
          'Item Number': order.ITEM_NO || 'N/A',
          'Material Number': order.MATERIAL_NO || 'N/A',
          'Order Quantity': this.cleanNumericValue(order.ORD_QUANT) || 'N/A',
          'Delivery Date': this.formatDate(order.DELIVERY_DATE) || 'N/A'
        }));
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching sales order data:', err);
        this.error = 'Failed to load sales order data.';
        this.loading = false;
      }
    });
  }

  private getOrderTypeDescription(ordType: string): string {
    const orderTypes: { [key: string]: string } = {
      'TA': 'Standard Order',
      'KB': 'Consignment Order',
      'KR': 'Return Order',
      'KG': 'Rush Order'
    };
    return orderTypes[ordType] || ordType;
  }

  private formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch {
      return dateString;
    }
  }

  private cleanNumericValue(value: any): string {
    if (!value) return '0';
    const numValue = parseFloat(value.toString().replace(/[^\d.-]/g, ''));
    if (isNaN(numValue)) return '0';
    return numValue.toString();
  }

  getTotalOrders(): number {
    return this.salesOrderList.length;
  }

  getUniqueOrderNumbers(): number {
    const uniqueOrders = new Set(this.salesOrderList.map(order => order['Sales Order Number']));
    return uniqueOrders.size;
  }

  getTotalQuantity(): number {
    return this.salesOrderList.reduce((total, order) => {
      const quantity = parseFloat(order['Order Quantity']) || 0;
      return total + quantity;
    }, 0);
  }

  getOrderTypeCount(): number {
    const uniqueTypes = new Set(this.salesOrderList.map(order => order['Order Type']));
    return uniqueTypes.size;
  }

  getOrderTypeClass(orderType: string): string {
    switch (orderType) {
      case 'Standard Order':
        return 'badge-standard';
      case 'Consignment Order':
        return 'badge-consignment';
      case 'Return Order':
        return 'badge-return';
      case 'Rush Order':
        return 'badge-rush';
      default:
        return 'badge-default';
    }
  }
} 