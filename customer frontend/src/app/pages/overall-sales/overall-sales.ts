import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { SummaryCards } from '../../shared/summary-cards/summary-cards';
import { FilterPanel } from '../../shared/filter-panel/filter-panel';
import { SummaryCard, FilterConfig } from '../../shared/types';

@Component({
  selector: 'app-overall-sales',
  standalone: true,
  templateUrl: './overall-sales.html',
  styleUrl: './overall-sales.scss',
  imports: [CommonModule, HttpClientModule, SummaryCards, FilterPanel]
})
export class OverallSales implements OnInit {
  salesList: any[] = [];
  filteredSalesList: any[] = [];
  loading = false;
  error = '';
  summaryCards: SummaryCard[] = [];
  filterConfigs: FilterConfig[] = [
    { key: 'SALE_ORD_NO', label: 'Sale Order No', type: 'text' },
    { key: 'ORDER_TYPE', label: 'Order Type', type: 'text' },
    { key: 'MATERIAL_DESC', label: 'Material Description', type: 'text' },
    { key: 'UOM', label: 'Unit of Measure', type: 'text' },
    { key: 'ORDER_QTY', label: 'Order Quantity', type: 'number' },
    { key: 'SALES_ORG', label: 'Sales Organization', type: 'text' },
    { key: 'DIVISION', label: 'Division', type: 'text' }
  ];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchOverallSalesData();
  }

  fetchOverallSalesData() {
    this.loading = true;
    this.error = '';
    const customerId = localStorage.getItem('customerId');
    this.http.post<any>('http://localhost:3000/custoverallsale', { username: customerId }).subscribe({
      next: (res) => {
        const response = res?.Envelope?.Body?.ZFM_CUST_OVERALL_SALE_SWAResponse;
        let salesData = response?.ET_OVERALL_SALE?.item || [];
        
        // Ensure salesData is always an array
        this.salesList = Array.isArray(salesData) ? salesData : [salesData];
        
        // Clean numeric values in the sales data
        this.salesList = this.salesList.map(sale => {
          const cleanedSale = { ...sale };
          // Clean all numeric fields that might exist
          Object.keys(cleanedSale).forEach(key => {
            if (typeof cleanedSale[key] === 'string' && !isNaN(parseFloat(cleanedSale[key]))) {
              cleanedSale[key] = this.cleanNumericValue(cleanedSale[key]);
            }
          });
          return cleanedSale;
        });
        
        this.filteredSalesList = [...this.salesList];
        this.calculateSummaryCards();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load overall sales data.';
        this.loading = false;
        // Add temporary mock data for testing
        this.salesList = [
          {
            SALE_ORD_NO: '0000000008',
            ORDER_DATE: '2025-05-15',
            CUSTOMER_NO: '0000000003',
            ORDER_TYPE: 'TA',
            SALES_ORG: 'Z001',
            ITEM_NO: '000010',
            MATERIAL_NO: '000000000000000009',
            MATERIAL_DESC: 'cookie',
            ORDER_QTY: '12',
            UOM: 'KG',
            DELIVERY_DATE: '2025-05-15',
            DIVISION: '01',
            DOC_STATUS: ''
          },
          {
            SALE_ORD_NO: '0000000011',
            ORDER_DATE: '2025-05-15',
            CUSTOMER_NO: '0000000003',
            ORDER_TYPE: 'TA',
            SALES_ORG: 'Z001',
            ITEM_NO: '000010',
            MATERIAL_NO: '000000000000000008',
            MATERIAL_DESC: 'biscuit',
            ORDER_QTY: '21',
            UOM: 'EA',
            DELIVERY_DATE: '2025-05-15',
            DIVISION: '01',
            DOC_STATUS: ''
          }
        ];
        this.filteredSalesList = [...this.salesList];
        this.calculateSummaryCards();
      }
    });
  }

  calculateSummaryCards() {
    const totalOrders = this.salesList.length;
    const uniqueOrderTypes = new Set(this.salesList.map(sale => sale.ORDER_TYPE)).size;
    const totalQuantity = this.salesList.reduce((sum, sale) => sum + parseFloat(this.cleanNumericValue(sale.ORDER_QTY)), 0);
    const uniqueMaterials = new Set(this.salesList.map(sale => sale.MATERIAL_DESC)).size;

    this.summaryCards = [
      {
        title: 'Total Orders',
        value: totalOrders.toString(),
        icon: '📋',
        color: 'green'
      },
      {
        title: 'Order Types',
        value: uniqueOrderTypes.toString(),
        icon: '🏷️',
        color: 'blue'
      },
      {
        title: 'Total Quantity',
        value: this.cleanNumericValue(totalQuantity.toString()),
        icon: '📦',
        color: 'orange'
      },
      {
        title: 'Unique Materials',
        value: uniqueMaterials.toString(),
        icon: '🛍️',
        color: 'purple'
      }
    ];
  }

  onFilterChange(filters: any) {
    this.filteredSalesList = this.salesList.filter(sale => {
      return Object.keys(filters).every(key => {
        const filterValue = filters[key];
        if (!filterValue) return true;
        
        const saleValue = sale[key];
        if (key === 'ORDER_QTY') {
          return parseFloat(this.cleanNumericValue(saleValue)) >= parseFloat(filterValue);
        }
        
        return saleValue?.toString().toLowerCase().includes(filterValue.toLowerCase());
      });
    });
  }

  getCustomerId(): string | null {
    return localStorage.getItem('customerId');
  }

  private cleanNumericValue(value: any): string {
    if (!value) return '0';
    const numValue = parseFloat(value.toString().replace(/[^\d.-]/g, ''));
    if (isNaN(numValue)) return '0';
    return numValue.toString();
  }
} 