import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrl: './login.scss',
  imports: [CommonModule, FormsModule, HttpClientModule],
})
export class Login {
  userId = '';
  password = '';
  showError = false;

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    const payload = {
      username: this.userId,
      password: this.password,
    };

    this.http.post<any>('http://localhost:3000/custlogin', payload).subscribe({
      next: (response) => {
        console.log('Login response:', response);
        
        // Check the SOAP response structure based on your Postman response
        const message = response?.Envelope?.Body?.ZFM_CUST_SWAResponse?.EV_MESSAGE;
        const status = response?.Envelope?.Body?.ZFM_CUST_SWAResponse?.EV_STATUS;

        if (status === 'S' && message?.toLowerCase().includes('successful')) {
          localStorage.setItem('customerId', this.userId);
          localStorage.setItem('loggedIn', 'true');
          this.router.navigate(['/home']);
        } else {
          this.showError = true;
        }
      },
      error: (err) => {
        console.error('Login error:', err);
        this.showError = true;
      }
    });
  }
}
