import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { SummaryCards, SummaryCard } from '../../shared/summary-cards/summary-cards';
import { FilterPanel, FilterConfig } from '../../shared/filter-panel/filter-panel';

@Component({
  selector: 'app-credit-debit-memo',
  standalone: true,
  templateUrl: './credit-debit-memo.html',
  styleUrl: './credit-debit-memo.scss',
  imports: [CommonModule, HttpClientModule, SummaryCards, FilterPanel]
})
export class CreditDebitMemo implements OnInit {
  memoList: any[] = [];
  filteredMemoList: any[] = [];
  loading = false;
  error = '';
  summaryCards: SummaryCard[] = [];
  
  filterConfigs: FilterConfig[] = [
    {
      type: 'text',
      label: 'Document Number',
      key: 'DOCUMENT_NUMBER',
      placeholder: 'Enter document number'
    },
    {
      type: 'select',
      label: 'Type',
      key: 'TYPE',
      options: [
        { label: 'Invoice', value: 'INVOICE' },
        { label: 'Credit Memo', value: 'CREDIT MEMO' },
        { label: 'Debit Memo', value: 'DEBIT MEMO' },
        { label: 'Other', value: 'OTHER' }
      ]
    },
    {
      type: 'text',
      label: 'Material',
      key: 'MATERIAL',
      placeholder: 'Enter material number'
    },
    {
      type: 'date',
      label: 'Date',
      key: 'DATE'
    },
    {
      type: 'number',
      label: 'Amount',
      key: 'AMOUNT',
      placeholder: 'Enter amount'
    }
  ];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchMemoData();
    this.testBackendConnection();
  }

  testBackendConnection() {
    this.http.get('http://localhost:3000/test').subscribe({
      next: (res) => {
        console.log('Backend is running:', res);
      },
      error: (err) => {
        console.error('Backend connection failed:', err);
        this.error = 'Backend server is not running. Please start the backend server.';
      }
    });
  }

  fetchMemoData() {
    this.loading = true;
    this.error = '';
    const customerId = localStorage.getItem('customerId');
    
    if (!customerId) {
      this.error = 'No customer ID found. Please login again.';
      this.loading = false;
      return;
    }

    console.log('Fetching memo data for customer:', customerId);
    
    this.http.post<any>('http://localhost:3000/custcreddebit', { username: customerId }).subscribe({
      next: (res) => {
        console.log('Raw API response:', res);
        
        // Try different response structures
        let memoData = [];
        
        if (res?.Envelope?.Body?.ZFM_CUST_CREDIT_DEBIT_SWAResponse?.T_CREDIT_DEBIT?.item) {
          memoData = res.Envelope.Body.ZFM_CUST_CREDIT_DEBIT_SWAResponse.T_CREDIT_DEBIT.item;
        } else if (res?.Envelope?.Body?.ZFM_CUST_CREDIT_DEBIT_SWAResponse?.ET_CREDIT_DEBIT?.item) {
          memoData = res.Envelope.Body.ZFM_CUST_CREDIT_DEBIT_SWAResponse.ET_CREDIT_DEBIT.item;
        } else if (res?.Envelope?.Body?.ZFM_CUST_CREDIT_DEBIT_SWAResponse?.ET_SALES_DATA?.item) {
          memoData = res.Envelope.Body.ZFM_CUST_CREDIT_DEBIT_SWAResponse.ET_SALES_DATA.item;
        } else if (Array.isArray(res)) {
          memoData = res;
        } else {
          console.log('No data found in response structure');
          memoData = [];
        }

        // Ensure memoData is always an array
        this.memoList = Array.isArray(memoData) ? memoData : [memoData];
        
        // Map the data to the expected format using the correct SOAP field names
        this.memoList = this.memoList.map(memo => ({
          DOCUMENT_NUMBER: memo.BILL_DOC_NO || 'N/A',
          TYPE: this.getMemoType(memo.BILL_TYPE) || 'N/A',
          DATE: memo.BILL_DATE || 'N/A',
          CURRENCY: 'EUR', // Default currency since not in response
          AMOUNT: this.cleanNumericValue(memo.NET_VALUE_ITEM || memo.NET_VALUE_HDR),
          MATERIAL: memo.MATERIAL_NO || 'N/A',
          DESCRIPTION: `Bill Type: ${memo.BILL_TYPE}`,
          QUANTITY: this.cleanNumericValue(memo.BILL_QTY),
          UNIT: 'EA',
          PAYER: memo.PAYER || 'N/A',
          SOLD_TO: memo.SOLD_TO || 'N/A',
          NET_VALUE_HDR: this.cleanNumericValue(memo.NET_VALUE_HDR),
          NET_VALUE_ITEM: this.cleanNumericValue(memo.NET_VALUE_ITEM),
          EXCHANGE_RATE: this.cleanNumericValue(memo.EXCHANGE_RATE),
          DOC_STATUS: memo.DOC_STATUS || 'N/A',
          TAX_CODE: memo.TAX_CODE || 'N/A',
          ITEM_NO: memo.ITEM_NO || 'N/A'
        }));
        
        this.filteredMemoList = [...this.memoList];
        
        console.log('Processed memo data:', this.memoList);
        
        this.calculateSummaryCards();
        this.loading = false;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.error = 'Failed to load credit/debit memo data. Using mock data for testing.';
        
        // Temporary mock data fallback
        this.memoList = [
          {
            BILL_DOC_NO: "0090000002",
            BILL_TYPE: "F2",
            PAYER: "0000000003",
            SOLD_TO: "0000000003",
            BILL_DATE: "2025-05-15",
            NET_VALUE_HDR: "1212.0",
            ITEM_NO: "000010",
            MATERIAL_NO: "000000000000000009",
            NET_VALUE_ITEM: "1212.0",
            EXCHANGE_RATE: "0.0",
            BILL_QTY: "12.0",
            DOC_STATUS: "",
            TAX_CODE: ""
          },
          {
            BILL_DOC_NO: "0090000100",
            BILL_TYPE: "G2",
            PAYER: "0000000003",
            SOLD_TO: "0000000003",
            BILL_DATE: "2025-05-21",
            NET_VALUE_HDR: "10.0",
            ITEM_NO: "000010",
            MATERIAL_NO: "000000000000000010",
            NET_VALUE_ITEM: "10.0",
            EXCHANGE_RATE: "0.0",
            BILL_QTY: "1.0",
            DOC_STATUS: "",
            TAX_CODE: ""
          },
          {
            BILL_DOC_NO: "0090000115",
            BILL_TYPE: "L2",
            PAYER: "0000000003",
            SOLD_TO: "0000000003",
            BILL_DATE: "2025-05-21",
            NET_VALUE_HDR: "14.0",
            ITEM_NO: "000010",
            MATERIAL_NO: "000000000000000016",
            NET_VALUE_ITEM: "14.0",
            EXCHANGE_RATE: "0.0",
            BILL_QTY: "1.0",
            DOC_STATUS: "",
            TAX_CODE: ""
          }
        ];
        
        // Map the mock data
        this.memoList = this.memoList.map(memo => ({
          DOCUMENT_NUMBER: memo.BILL_DOC_NO || 'N/A',
          TYPE: this.getMemoType(memo.BILL_TYPE) || 'N/A',
          DATE: memo.BILL_DATE || 'N/A',
          CURRENCY: 'EUR',
          AMOUNT: this.cleanNumericValue(memo.NET_VALUE_ITEM || memo.NET_VALUE_HDR),
          MATERIAL: memo.MATERIAL_NO || 'N/A',
          DESCRIPTION: `Bill Type: ${memo.BILL_TYPE}`,
          QUANTITY: this.cleanNumericValue(memo.BILL_QTY),
          UNIT: 'EA',
          PAYER: memo.PAYER || 'N/A',
          SOLD_TO: memo.SOLD_TO || 'N/A',
          NET_VALUE_HDR: this.cleanNumericValue(memo.NET_VALUE_HDR),
          NET_VALUE_ITEM: this.cleanNumericValue(memo.NET_VALUE_ITEM),
          EXCHANGE_RATE: this.cleanNumericValue(memo.EXCHANGE_RATE),
          DOC_STATUS: memo.DOC_STATUS || 'N/A',
          TAX_CODE: memo.TAX_CODE || 'N/A',
          ITEM_NO: memo.ITEM_NO || 'N/A'
        }));
        
        this.filteredMemoList = [...this.memoList];
        this.calculateSummaryCards();
        this.loading = false;
      }
    });
  }

  calculateSummaryCards() {
    const totalAmount = this.memoList.reduce((sum, memo) => {
      const amount = parseFloat(this.cleanNumericValue(memo.AMOUNT));
      return sum + amount;
    }, 0);

    const invoices = this.memoList.filter(memo => 
      memo.TYPE?.toUpperCase().includes('INVOICE')
    );
    const invoiceAmount = invoices.reduce((sum, memo) => {
      const amount = parseFloat(this.cleanNumericValue(memo.AMOUNT));
      return sum + amount;
    }, 0);

    const creditMemos = this.memoList.filter(memo => 
      memo.TYPE?.toUpperCase().includes('CREDIT')
    );
    const creditAmount = creditMemos.reduce((sum, memo) => {
      const amount = parseFloat(this.cleanNumericValue(memo.AMOUNT));
      return sum + amount;
    }, 0);

    const debitMemos = this.memoList.filter(memo => 
      memo.TYPE?.toUpperCase().includes('DEBIT')
    );
    const debitAmount = debitMemos.reduce((sum, memo) => {
      const amount = parseFloat(this.cleanNumericValue(memo.AMOUNT));
      return sum + amount;
    }, 0);

    const otherMemos = this.memoList.filter(memo => 
      !memo.TYPE?.toUpperCase().includes('INVOICE') && 
      !memo.TYPE?.toUpperCase().includes('CREDIT') && 
      !memo.TYPE?.toUpperCase().includes('DEBIT')
    );
    const otherAmount = otherMemos.reduce((sum, memo) => {
      const amount = parseFloat(this.cleanNumericValue(memo.AMOUNT));
      return sum + amount;
    }, 0);

    this.summaryCards = [
      {
        title: 'TOTAL AMOUNT',
        value: `€${totalAmount.toFixed(2)}`,
        subtitle: `${this.memoList.length} documents`,
        color: 'blue'
      },
      {
        title: 'INVOICES',
        value: invoices.length.toString(),
        subtitle: `€${invoiceAmount.toFixed(2)}`,
        color: 'purple'
      },
      {
        title: 'CREDIT MEMOS',
        value: creditMemos.length.toString(),
        subtitle: `€${creditAmount.toFixed(2)}`,
        color: 'green'
      },
      {
        title: 'DEBIT MEMOS',
        value: debitMemos.length.toString(),
        subtitle: `€${debitAmount.toFixed(2)}`,
        color: 'red'
      }
    ];
  }

  onFilterChange(filters: any) {
    this.filteredMemoList = this.memoList.filter(memo => {
      return Object.keys(filters).every(key => {
        const filterValue = filters[key];
        if (!filterValue) return true;

        const memoValue = memo[key]?.toString().toLowerCase() || '';
        const filterValueLower = filterValue.toString().toLowerCase();

        if (key === 'DATE') {
          return memoValue.includes(filterValueLower);
        }

        if (key === 'AMOUNT') {
          const memoAmount = parseFloat(this.cleanNumericValue(memo.AMOUNT));
          const filterAmount = parseFloat(filterValue);
          return memoAmount >= filterAmount;
        }

        if (key === 'QUANTITY') {
          const memoQuantity = parseFloat(this.cleanNumericValue(memo.QUANTITY));
          const filterQuantity = parseFloat(filterValue);
          return memoQuantity >= filterQuantity;
        }

        return memoValue.includes(filterValueLower);
      });
    });
  }

  getCustomerId(): string | null {
    return localStorage.getItem('customerId');
  }

  private getMemoType(billType: string): string {
    // Based on the SOAP response, BILL_TYPE values are F2, G2, L2
    // We'll categorize them based on common SAP billing types
    switch (billType) {
      case 'F2':
        return 'INVOICE';
      case 'G2':
        return 'CREDIT MEMO';
      case 'L2':
        return 'DEBIT MEMO';
      default:
        return 'OTHER';
    }
  }

  private cleanNumericValue(value: any): string {
    if (!value) return '0';
    const numValue = parseFloat(value.toString().replace(/[^\d.-]/g, ''));
    if (isNaN(numValue)) return '0';
    return numValue.toString();
  }
} 