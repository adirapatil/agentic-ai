import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase.service';
import { User } from '@supabase/supabase-js';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="header">
      <div class="container">
        <a routerLink="/" class="logo">
          <span class="logo-icon">🛍️</span>
          <span class="logo-text">ShopHub</span>
        </a>

        <nav class="nav">
          <a routerLink="/" class="nav-link">Home</a>
          <a routerLink="/products" class="nav-link">Products</a>
          <a routerLink="/cart" class="nav-link cart-link">
            🛒 Cart
            <span class="cart-badge" *ngIf="cartCount > 0">{{ cartCount }}</span>
          </a>
          <a *ngIf="currentUser" routerLink="/orders" class="nav-link">Orders</a>
          <a *ngIf="!currentUser" routerLink="/auth" class="nav-link auth-link">Sign In</a>
          <button *ngIf="currentUser" (click)="signOut()" class="nav-link logout-btn">Sign Out</button>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #fff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      z-index: 1000;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 70px;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: #1a1a1a;
      font-size: 24px;
      font-weight: 700;
      transition: transform 0.2s;
    }

    .logo:hover {
      transform: scale(1.05);
    }

    .logo-icon {
      font-size: 32px;
    }

    .logo-text {
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .nav {
      display: flex;
      gap: 32px;
      align-items: center;
    }

    .nav-link {
      text-decoration: none;
      color: #4b5563;
      font-weight: 500;
      font-size: 15px;
      transition: color 0.2s;
      position: relative;
      padding: 8px 0;
    }

    .nav-link:hover {
      color: #2563eb;
    }

    .nav-link::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: #2563eb;
      transform: scaleX(0);
      transition: transform 0.2s;
    }

    .nav-link:hover::after {
      transform: scaleX(1);
    }

    .cart-link {
      position: relative;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .cart-badge {
      position: absolute;
      top: -4px;
      right: -12px;
      background: #ef4444;
      color: white;
      border-radius: 10px;
      padding: 2px 6px;
      font-size: 11px;
      font-weight: 600;
      min-width: 18px;
      text-align: center;
    }

    .auth-link {
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
      padding: 10px 24px;
      border-radius: 8px;
      font-weight: 600;
    }

    .auth-link::after {
      display: none;
    }

    .auth-link:hover {
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
    }

    .logout-btn {
      background: #ef4444;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 15px;
      transition: all 0.2s;
    }

    .logout-btn:hover {
      background: #dc2626;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    }

    @media (max-width: 768px) {
      .container {
        padding: 0 16px;
      }

      .nav {
        gap: 16px;
      }

      .nav-link {
        font-size: 14px;
      }

      .logo-text {
        display: none;
      }
    }
  `]
})
export class HeaderComponent implements OnInit {
  currentUser: User | null = null;
  cartCount = 0;

  constructor(
    private supabaseService: SupabaseService,
    private router: Router
  ) {}

  ngOnInit() {
    this.supabaseService.currentUser.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.loadCartCount();
      } else {
        this.cartCount = 0;
      }
    });
  }

  async loadCartCount() {
    const { data } = await this.supabaseService.getCartItems();
    this.cartCount = data?.length || 0;
  }

  async signOut() {
    await this.supabaseService.signOut();
    this.router.navigate(['/']);
  }
}
