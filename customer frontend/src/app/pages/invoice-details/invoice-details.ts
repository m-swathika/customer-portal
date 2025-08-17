import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { SummaryCards, SummaryCard } from '../../shared/summary-cards/summary-cards';
import { SafePipe } from '../../shared/safe.pipe';

interface RawInvoiceData {
  VBELN: string;
  FRDAT: string;
  NETWR: string;
}

interface DisplayInvoiceData {
  'Invoice Number': string;
  'Invoice Date': string;
  'Net Value': string;
}

@Component({
  selector: 'app-invoice-details',
  standalone: true,
  templateUrl: './invoice-details.html',
  styleUrl: './invoice-details.scss',
  imports: [CommonModule, HttpClientModule, SummaryCards, SafePipe]
})
export class InvoiceDetails implements OnInit {
  invoiceList: DisplayInvoiceData[] = [];
  loading = false;
  error = '';
  summaryCards: SummaryCard[] = [];
  selectedInvoice: string | null = null;
  pdfData: string | null = null;
  pdfLoading = false;
  showPdfPreview = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchInvoiceData();
  }

  fetchInvoiceData() {
    this.loading = true;
    this.error = '';
    const customerId = localStorage.getItem('customerId');
    
    if (!customerId) {
      this.error = 'No customer ID found. Please login again.';
      this.loading = false;
      return;
    }

    console.log('Fetching invoice data for customer:', customerId);
    
    this.http.post<any>('http://localhost:3000/custinvoice', { username: customerId }).subscribe({
      next: (res) => {
        console.log('Raw invoice response:', res);
        
        const response = res?.Envelope?.Body?.ZFM_CUST_INVOICE_FORM_SWAResponse;
        let invoiceData = response?.EV_INVOICE_FORM?.item || [];
        
        // Ensure invoiceData is always an array
        const rawInvoiceList = Array.isArray(invoiceData) ? invoiceData : [invoiceData];
        
        // Transform the data to user-friendly format
        this.invoiceList = rawInvoiceList.map((invoice: RawInvoiceData) => ({
          'Invoice Number': invoice.VBELN || 'N/A',
          'Invoice Date': this.formatDate(invoice.FRDAT) || 'N/A',
          'Net Value': this.formatCurrency(invoice.NETWR) || 'N/A'
        }));
        
        console.log('Processed invoice data:', this.invoiceList);
        
        this.calculateSummaryCards();
        this.loading = false;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.error = 'Failed to load invoice data.';
        this.loading = false;
      }
    });
  }

  fetchInvoicePdf(invoiceNumber: string) {
    this.pdfLoading = true;
    this.selectedInvoice = invoiceNumber;
    this.error = ''; // Clear any previous errors
    
    const customerId = localStorage.getItem('customerId');
    if (!customerId) {
      this.error = 'No customer ID found. Please login again.';
      this.pdfLoading = false;
      return;
    }

    console.log('Fetching PDF for invoice:', invoiceNumber);
    
    this.http.post<any>('http://localhost:3000/custinvoiceform', { username: invoiceNumber }).subscribe({
      next: (res) => {
        console.log('PDF response:', res);
        
        const response = res?.Envelope?.Body?.ZFM_CUST_INVOICE_SWAResponse;
        const pdfBase64 = response?.P_PDF;
        
        if (pdfBase64 && pdfBase64.trim() !== '') {
          // Validate that it's actually base64 data
          try {
            // Test if it's valid base64
            atob(pdfBase64);
            this.pdfData = pdfBase64;
            this.showPdfPreview = true;
            console.log('PDF data loaded successfully, length:', pdfBase64.length);
          } catch (e) {
            console.error('Invalid base64 data:', e);
            this.error = 'Invalid PDF data received from server.';
            this.pdfData = null;
            this.showPdfPreview = false;
          }
        } else {
          console.error('No PDF data in response');
          this.error = 'No PDF data received from server.';
          this.pdfData = null;
          this.showPdfPreview = false;
        }
        
        this.pdfLoading = false;
      },
      error: (err) => {
        console.error('PDF API Error:', err);
        this.error = 'Failed to load PDF.';
        this.pdfData = null;
        this.showPdfPreview = false;
        this.pdfLoading = false;
      }
    });
  }

  previewPdf(invoiceNumber: string) {
    this.fetchInvoicePdf(invoiceNumber);
  }

  downloadPdf(invoiceNumber: string) {
    this.pdfLoading = true;
    this.selectedInvoice = invoiceNumber;
    
    const customerId = localStorage.getItem('customerId');
    if (!customerId) {
      this.error = 'No customer ID found. Please login again.';
      this.pdfLoading = false;
      return;
    }

    console.log('Downloading PDF for invoice:', invoiceNumber);
    
    this.http.post<any>('http://localhost:3000/custinvoiceform', { username: invoiceNumber }).subscribe({
      next: (res) => {
        console.log('PDF response:', res);
        
        const response = res?.Envelope?.Body?.ZFM_CUST_INVOICE_SWAResponse;
        const pdfBase64 = response?.P_PDF;
        
        if (pdfBase64) {
          this.downloadPdfFile(pdfBase64, `invoice-${invoiceNumber}.pdf`);
        } else {
          this.error = 'No PDF data received from server.';
        }
        
        this.pdfLoading = false;
      },
      error: (err) => {
        console.error('PDF API Error:', err);
        this.error = 'Failed to download PDF.';
        this.pdfLoading = false;
      }
    });
  }

  private downloadPdfFile(base64Data: string, filename: string) {
    try {
      // Convert base64 to blob
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      this.error = 'Failed to download PDF file.';
    }
  }

  closePdfPreview() {
    this.showPdfPreview = false;
    this.pdfData = null;
    this.selectedInvoice = null;
    this.error = ''; // Clear any errors when closing
  }

  // Method to handle PDF iframe load errors
  onPdfLoadError(event?: any) {
    console.error('PDF iframe failed to load', event);
    this.error = 'PDF preview failed to load. Please try downloading instead.';
  }

  // Debug method to test PDF data
  testPdfData() {
    if (this.pdfData) {
      console.log('PDF Data length:', this.pdfData.length);
      console.log('PDF Data starts with:', this.pdfData.substring(0, 50));
      console.log('PDF Data ends with:', this.pdfData.substring(this.pdfData.length - 50));
      
      // Test if it's valid base64
      try {
        const decoded = atob(this.pdfData);
        console.log('Decoded length:', decoded.length);
        
        // Convert string to Uint8Array for byte analysis
        const bytes = new Uint8Array(decoded.length);
        for (let i = 0; i < decoded.length; i++) {
          bytes[i] = decoded.charCodeAt(i);
        }
        console.log('First few bytes:', Array.from(bytes.slice(0, 10)).map(b => b.toString(16)));
        
        // Check if it looks like a PDF (should start with %PDF)
        const pdfHeader = decoded.substring(0, 4);
        console.log('PDF header check:', pdfHeader, pdfHeader === '%PDF' ? '✅ Valid PDF' : '❌ Not a PDF');
        
      } catch (e) {
        console.error('Invalid base64:', e);
      }
    } else {
      console.log('No PDF data available');
    }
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

  private formatCurrency(amount: string): string {
    if (!amount) return 'N/A';
    const cleanAmount = this.cleanNumericValue(amount);
    return `€${cleanAmount}`;
  }

  private cleanNumericValue(value: any): string {
    if (!value) return '0';
    const numValue = parseFloat(value.toString().replace(/[^\d.-]/g, ''));
    if (isNaN(numValue)) return '0';
    return numValue.toString();
  }

  calculateSummaryCards() {
    const totalInvoices = this.invoiceList.length;
    const totalValue = this.invoiceList.reduce((sum, invoice) => {
      const value = parseFloat(invoice['Net Value'].replace('€', '').replace(',', '')) || 0;
      return sum + value;
    }, 0);
    const averageValue = totalInvoices > 0 ? totalValue / totalInvoices : 0;
    const uniqueInvoices = new Set(this.invoiceList.map(invoice => invoice['Invoice Number'])).size;

    this.summaryCards = [
      {
        title: 'Total Invoices',
        value: totalInvoices,
        color: 'blue',
        icon: '📄'
      },
      {
        title: 'Unique Invoices',
        value: uniqueInvoices,
        color: 'green',
        icon: '📋'
      },
      {
        title: 'Total Value',
        value: `€${totalValue.toFixed(2)}`,
        color: 'purple',
        icon: '💰'
      },
      {
        title: 'Average Value',
        value: `€${averageValue.toFixed(2)}`,
        color: 'orange',
        icon: '📊'
      }
    ];
  }

  getCustomerId(): string | null {
    return localStorage.getItem('customerId');
  }
} 