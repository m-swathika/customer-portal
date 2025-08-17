import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Home } from './pages/home/home';
import { CustomerProfile } from './pages/customer-profile/customer-profile';
import { Dashboard } from './pages/dashboard/dashboard';
import { FinancialSheet } from './pages/financial-sheet/financial-sheet';
import { InquiryData } from './pages/inquiry-data/inquiry-data';
import { SaleOrderData } from './pages/sale-order-data/sale-order-data';
import { ListOfDelivery } from './pages/list-of-delivery/list-of-delivery';
import { InvoiceDetails } from './pages/invoice-details/invoice-details';
import { PaymentsAging } from './pages/payments-aging/payments-aging';
import { CreditDebitMemo } from './pages/credit-debit-memo/credit-debit-memo';
import { OverallSales } from './pages/overall-sales/overall-sales';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'home', component: Home },
  { path: 'customer-profile', component: CustomerProfile },
  { path: 'dashboard', component: Dashboard },
  { path: 'financial-sheet', component: FinancialSheet },
  { path: 'inquiry-data', component: InquiryData },
  { path: 'sale-order-data', component: SaleOrderData },
  { path: 'list-of-delivery', component: ListOfDelivery },
  { path: 'invoice-details', component: InvoiceDetails },
  { path: 'payments-aging', component: PaymentsAging },
  { path: 'credit-debit-memo', component: CreditDebitMemo },
  { path: 'overall-sales', component: OverallSales },
];
