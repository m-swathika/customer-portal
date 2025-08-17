import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { SummaryCards, SummaryCard } from '../../shared/summary-cards/summary-cards';
import { FilterPanel, FilterConfig } from '../../shared/filter-panel/filter-panel';

@Component({
  selector: 'app-list-of-delivery',
  standalone: true,
  templateUrl: './list-of-delivery.html',
  styleUrl: './list-of-delivery.scss',
  imports: [CommonModule, HttpClientModule, SummaryCards, FilterPanel]
})
export class ListOfDelivery implements OnInit {
  deliveryList: any[] = [];
  filteredDeliveryList: any[] = [];
  loading = false;
  error = '';
  summaryCards: SummaryCard[] = [];
  filterConfig: FilterConfig[] = [
    {
      type: 'text',
      label: 'Delivery Number',
      key: 'delivNo',
      placeholder: 'Search by delivery number'
    },
    {
      type: 'text',
      label: 'Material Number',
      key: 'materialNo',
      placeholder: 'Search by material number'
    },
    {
      type: 'date',
      label: 'Delivery Date',
      key: 'delivDate'
    },
    {
      type: 'select',
      label: 'Base UOM',
      key: 'baseUom',
      options: [
        { label: 'KG', value: 'KG' },
        { label: 'EA', value: 'EA' },
        { label: 'IN', value: 'IN' }
      ]
    }
  ];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchDeliveryData();
  }

  fetchDeliveryData() {
    this.loading = true;
    this.error = '';
    const customerId = localStorage.getItem('customerId');
    this.http.post<any>('http://localhost:3000/custdelivery', { username: customerId }).subscribe({
      next: (res) => {
        const response = res?.Envelope?.Body?.ZFM_CUST_DELIVERY_SWAResponse;
        let deliveryData = response?.ET_DELIVERY_DATA?.item || [];
        
        // Ensure deliveryData is always an array
        this.deliveryList = Array.isArray(deliveryData) ? deliveryData : [deliveryData];
        
        // Clean numeric values in the delivery data
        this.deliveryList = this.deliveryList.map(delivery => {
          const cleanedDelivery = { ...delivery };
          // Clean all numeric fields that might exist
          Object.keys(cleanedDelivery).forEach(key => {
            if (typeof cleanedDelivery[key] === 'string' && !isNaN(parseFloat(cleanedDelivery[key]))) {
              cleanedDelivery[key] = this.cleanNumericValue(cleanedDelivery[key]);
            }
          });
          return cleanedDelivery;
        });
        
        this.filteredDeliveryList = [...this.deliveryList];
        this.updateSummaryCards();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load delivery data.';
        this.loading = false;
      }
    });
  }

  updateSummaryCards() {
    if (this.deliveryList.length === 0) {
      this.summaryCards = [];
      return;
    }

    const totalDeliveries = new Set(this.deliveryList.map(d => d.DELIV_NO)).size;
    const totalItems = this.deliveryList.length;
    const totalQuantity = this.deliveryList.reduce((sum, d) => sum + parseFloat(d.DELIV_QTY || '0'), 0);
    const uniqueMaterials = new Set(this.deliveryList.map(d => d.MATERIAL_NO).filter(m => m)).size;

    this.summaryCards = [
      {
        title: 'Total Deliveries',
        value: totalDeliveries,
        subtitle: 'Unique delivery numbers',
        color: 'blue',
        icon: '📦'
      },
      {
        title: 'Total Items',
        value: totalItems,
        subtitle: 'Total delivery items',
        color: 'green',
        icon: '📋'
      },
      {
        title: 'Total Quantity',
        value: totalQuantity.toFixed(1),
        subtitle: 'Sum of all quantities',
        color: 'orange',
        icon: '⚖️'
      },
      {
        title: 'Unique Materials',
        value: uniqueMaterials,
        subtitle: 'Different materials delivered',
        color: 'purple',
        icon: '🏷️'
      }
    ];
  }

  onFilterChange(filters: any) {
    this.filteredDeliveryList = this.deliveryList.filter(delivery => {
      // Filter by delivery number
      if (filters.delivNo && !delivery.DELIV_NO?.toLowerCase().includes(filters.delivNo.toLowerCase())) {
        return false;
      }
      
      // Filter by material number
      if (filters.materialNo && !delivery.MATERIAL_NO?.toLowerCase().includes(filters.materialNo.toLowerCase())) {
        return false;
      }
      
      // Filter by delivery date
      if (filters.delivDate && delivery.DELIV_DATE !== filters.delivDate) {
        return false;
      }
      
      // Filter by base UOM
      if (filters.baseUom && delivery.BASE_UOM !== filters.baseUom) {
        return false;
      }
      
      return true;
    });
  }

  private cleanNumericValue(value: any): string {
    if (!value) return '0';
    const numValue = parseFloat(value.toString().replace(/[^\d.-]/g, ''));
    if (isNaN(numValue)) return '0';
    return numValue.toString();
  }
} 