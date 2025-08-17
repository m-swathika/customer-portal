import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-customer-profile',
  standalone: true,
  templateUrl: './customer-profile.html',
  styleUrl: './customer-profile.scss',
  imports: [CommonModule, HttpClientModule]
})
export class CustomerProfile implements OnInit {
  profile: any = null;
  profileData: any = null;
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchProfile();
  }

  fetchProfile() {
    this.loading = true;
    this.error = '';
    const customerId = localStorage.getItem('customerId');
    
    console.log('Fetching profile for customer ID:', customerId);
    
    this.http.post<any>('http://localhost:3000/custprofile', { username: customerId }).subscribe({
      next: (res) => {
        console.log('Profile response:', res);
        
        // Extract the customer data from the correct path
        if (res?.Envelope?.Body?.ZFM_CUST_PROFILE_SWAResponse?.ES_CUST_DATA) {
          this.profileData = res.Envelope.Body.ZFM_CUST_PROFILE_SWAResponse.ES_CUST_DATA;
          this.profile = res.Envelope.Body.ZFM_CUST_PROFILE_SWAResponse;
        } else if (res?.ES_CUST_DATA) {
          this.profileData = res.ES_CUST_DATA;
          this.profile = res;
        } else if (res?.data) {
          this.profileData = res.data;
          this.profile = res;
        } else if (res && typeof res === 'object') {
          // If response is a direct object, use it
          this.profileData = res;
          this.profile = res;
        } else {
          this.error = 'Unexpected response structure';
          console.error('Unexpected response structure:', res);
        }
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Profile fetch error:', err);
        this.error = 'Failed to load profile: ' + (err.message || 'Unknown error');
        this.loading = false;
      }
    });
  }
} 