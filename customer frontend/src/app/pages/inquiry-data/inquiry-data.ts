import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

interface RawInquiryData {
  VBELN: string;
  AUART: string;
  ERDAT: string;
  VKORG: string;
  VTWEG: string;
  SPART: string;
  KUNNR: string;
  ARKTX: string;
  KWMENG: string;
  VRKME: string;
  NETWR: string;
  WAERK: string;
  VSTEL: string;
  BSTNK: string;
  MATNR: string;
}

interface DisplayInquiryData {
  'Sales Document': string;
  'Document Type': string;
  'Creation Date': string;
  'Sales Organization': string;
  'Distribution Channel': string;
  'Division': string;
  'Customer Number': string;
  'Material Description': string;
  'Order Quantity': string;
  'Unit': string;
  'Net Value': string;
  'Currency': string;
  'Shipping Point': string;
  'Purchase Order': string;
  'Material Number': string;
}

@Component({
  selector: 'app-inquiry-data',
  standalone: true,
  templateUrl: './inquiry-data.html',
  styleUrl: './inquiry-data.scss',
  imports: [CommonModule, HttpClientModule]
})
export class InquiryData implements OnInit {
  inquiryList: DisplayInquiryData[] = [];
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchInquiryData();
  }

  fetchInquiryData() {
    this.loading = true;
    this.error = '';
    const customerId = localStorage.getItem('customerId');
    this.http.post<any>('http://localhost:3000/custinquiry', { username: customerId }).subscribe({
      next: (res) => {
        console.log('Raw inquiry response:', res);
        const response = res?.Envelope?.Body?.ZFM_CUST_INQUIRY_SWAResponse;
        let inquiryData = response?.EV_INQUIRY?.item || [];
        
        // Ensure inquiryData is always an array
        const rawInquiryList = Array.isArray(inquiryData) ? inquiryData : [inquiryData];
        
        // Transform the data to user-friendly format
        this.inquiryList = rawInquiryList.map((inquiry: RawInquiryData) => ({
          'Sales Document': inquiry.VBELN || 'N/A',
          'Document Type': this.getDocumentTypeDescription(inquiry.AUART) || 'N/A',
          'Creation Date': this.formatDate(inquiry.ERDAT) || 'N/A',
          'Sales Organization': inquiry.VKORG || 'N/A',
          'Distribution Channel': inquiry.VTWEG || 'N/A',
          'Division': inquiry.SPART || 'N/A',
          'Customer Number': inquiry.KUNNR || 'N/A',
          'Material Description': inquiry.ARKTX || 'N/A',
          'Order Quantity': this.cleanNumericValue(inquiry.KWMENG) || 'N/A',
          'Unit': inquiry.VRKME || 'N/A',
          'Net Value': this.formatCurrency(inquiry.NETWR, inquiry.WAERK) || 'N/A',
          'Currency': inquiry.WAERK || 'N/A',
          'Shipping Point': inquiry.VSTEL || 'N/A',
          'Purchase Order': inquiry.BSTNK || 'N/A',
          'Material Number': inquiry.MATNR || 'N/A'
        }));
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching inquiry data:', err);
        this.error = 'Failed to load inquiry data.';
        this.loading = false;
      }
    });
  }

  private getDocumentTypeDescription(auart: string): string {
    const documentTypes: { [key: string]: string } = {
      'TA': 'Standard Order',
      'AF': 'Inquiry',
      'AG': 'Quotation'
    };
    return documentTypes[auart] || auart;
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

  private formatCurrency(amount: string, currency: string): string {
    if (!amount || !currency) return 'N/A';
    const cleanAmount = this.cleanNumericValue(amount);
    return `${cleanAmount} ${currency}`;
  }

  private cleanNumericValue(value: any): string {
    if (!value) return '0';
    const numValue = parseFloat(value.toString().replace(/[^\d.-]/g, ''));
    if (isNaN(numValue)) return '0';
    return numValue.toString();
  }

  getOrderCount(): number {
    return this.inquiryList.filter(inquiry => inquiry['Document Type'] === 'Standard Order').length;
  }

  getInquiryCount(): number {
    return this.inquiryList.filter(inquiry => inquiry['Document Type'] === 'Inquiry').length;
  }

  getQuotationCount(): number {
    return this.inquiryList.filter(inquiry => inquiry['Document Type'] === 'Quotation').length;
  }

  getDocumentTypeClass(documentType: string): string {
    switch (documentType) {
      case 'Standard Order':
        return 'badge-order';
      case 'Inquiry':
        return 'badge-inquiry';
      case 'Quotation':
        return 'badge-quotation';
      default:
        return 'badge-default';
    }
  }
} 