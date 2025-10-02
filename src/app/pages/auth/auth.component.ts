import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="auth-page">
      <div class="container">
        <div class="auth-card">
          <div class="auth-header">
            <h1 class="auth-title">{{ isSignUp ? 'Create Account' : 'Welcome Back' }}</h1>
            <p class="auth-subtitle">
              {{ isSignUp ? 'Sign up to start shopping' : 'Sign in to your account' }}
            </p>
          </div>

          <form (submit)="handleSubmit($event)" class="auth-form">
            <div class="form-group">
              <label>Email</label>
              <input type="email" [(ngModel)]="email" name="email" placeholder="you@example.com" required />
            </div>

            <div class="form-group">
              <label>Password</label>
              <input type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required />
            </div>

            <button type="submit" [disabled]="loading" class="submit-button">
              {{ loading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Sign In') }}
            </button>

            <div *ngIf="errorMessage" class="error-message">
              {{ errorMessage }}
            </div>
          </form>

          <div class="auth-footer">
            <p>
              {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
              <button (click)="toggleMode()" class="toggle-button">
                {{ isSignUp ? 'Sign In' : 'Sign Up' }}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      padding: 48px 24px;
    }

    .container {
      width: 100%;
      max-width: 480px;
    }

    .auth-card {
      background: white;
      border-radius: 20px;
      padding: 48px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
    }

    .auth-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .auth-title {
      font-size: 32px;
      font-weight: 800;
      margin: 0 0 12px;
      color: #1a1a1a;
    }

    .auth-subtitle {
      font-size: 16px;
      color: #6b7280;
      margin: 0;
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-weight: 600;
      color: #374151;
      font-size: 14px;
    }

    .form-group input {
      padding: 14px 16px;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      font-size: 15px;
      transition: all 0.2s;
    }

    .form-group input:focus {
      outline: none;
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .submit-button {
      width: 100%;
      padding: 16px;
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-weight: 700;
      font-size: 16px;
      cursor: pointer;
      transition: all 0.3s;
      margin-top: 8px;
    }

    .submit-button:hover:not(:disabled) {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(37, 99, 235, 0.3);
    }

    .submit-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .error-message {
      padding: 12px 16px;
      background: #fee2e2;
      color: #ef4444;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      text-align: center;
    }

    .auth-footer {
      margin-top: 32px;
      text-align: center;
    }

    .auth-footer p {
      color: #6b7280;
      margin: 0;
      font-size: 15px;
    }

    .toggle-button {
      background: none;
      border: none;
      color: #2563eb;
      font-weight: 700;
      cursor: pointer;
      padding: 0;
      margin-left: 4px;
      text-decoration: underline;
      font-size: 15px;
    }

    .toggle-button:hover {
      color: #1d4ed8;
    }

    @media (max-width: 768px) {
      .auth-card {
        padding: 32px 24px;
      }

      .auth-title {
        font-size: 28px;
      }
    }
  `]
})
export class AuthComponent {
  email = '';
  password = '';
  isSignUp = false;
  loading = false;
  errorMessage = '';

  constructor(
    private supabaseService: SupabaseService,
    private router: Router
  ) {}

  async handleSubmit(event: Event) {
    event.preventDefault();
    this.errorMessage = '';
    this.loading = true;

    try {
      if (this.isSignUp) {
        const { error } = await this.supabaseService.signUp(this.email, this.password);
        if (error) throw error;
        alert('Account created! Please sign in.');
        this.isSignUp = false;
      } else {
        const { error } = await this.supabaseService.signIn(this.email, this.password);
        if (error) throw error;
        this.router.navigate(['/']);
      }
    } catch (error: any) {
      this.errorMessage = error.message || 'An error occurred';
    } finally {
      this.loading = false;
    }
  }

  toggleMode() {
    this.isSignUp = !this.isSignUp;
    this.errorMessage = '';
  }
}
