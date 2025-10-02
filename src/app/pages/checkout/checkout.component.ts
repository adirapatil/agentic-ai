import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="checkout-page">
      <div class="container">
        <h1 class="page-title">Checkout</h1>

        <div *ngIf="loading" class="loading">Loading...</div>

        <div *ngIf="!loading && cartItems.length === 0" class="empty-state">
          <p>Your cart is empty. Add some items before checking out.</p>
          <a routerLink="/products" class="shop-button">Shop Now</a>
        </div>

        <div *ngIf="!loading && cartItems.length > 0" class="checkout-content">
          <div class="checkout-form">
            <section class="form-section">
              <h2>Shipping Address</h2>
              <div class="form-grid">
                <div class="form-group">
                  <label>Full Name</label>
                  <input type="text" [(ngModel)]="shippingAddress.fullName" required />
                </div>
                <div class="form-group">
                  <label>Email</label>
                  <input type="email" [(ngModel)]="shippingAddress.email" required />
                </div>
                <div class="form-group full-width">
                  <label>Address Line 1</label>
                  <input type="text" [(ngModel)]="shippingAddress.address1" required />
                </div>
                <div class="form-group full-width">
                  <label>Address Line 2</label>
                  <input type="text" [(ngModel)]="shippingAddress.address2" />
                </div>
                <div class="form-group">
                  <label>City</label>
                  <input type="text" [(ngModel)]="shippingAddress.city" required />
                </div>
                <div class="form-group">
                  <label>State/Province</label>
                  <input type="text" [(ngModel)]="shippingAddress.state" required />
                </div>
                <div class="form-group">
                  <label>Postal Code</label>
                  <input type="text" [(ngModel)]="shippingAddress.postalCode" required />
                </div>
                <div class="form-group">
                  <label>Country</label>
                  <input type="text" [(ngModel)]="shippingAddress.country" required />
                </div>
              </div>
            </section>
          </div>

          <div class="order-summary">
            <h2>Order Summary</h2>
            <div class="summary-items">
              <div *ngFor="let item of cartItems" class="summary-item">
                <div class="item-info">
                  <span class="item-name">{{ item.products.name }}</span>
                  <span class="item-qty">× {{ item.quantity }}</span>
                </div>
                <span class="item-price">\${{ (item.products.price * item.quantity).toFixed(2) }}</span>
              </div>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row">
              <span>Subtotal</span>
              <span>\${{ total.toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row total">
              <span>Total</span>
              <span>\${{ total.toFixed(2) }}</span>
            </div>
            <button (click)="placeOrder()" [disabled]="submitting" class="place-order-button">
              {{ submitting ? 'Processing...' : 'Place Order' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .checkout-page {
      min-height: 100vh;
      padding: 48px 0;
      background: #f9fafb;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .page-title {
      font-size: 40px;
      font-weight: 800;
      margin: 0 0 48px;
      color: #1a1a1a;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 80px 20px;
      font-size: 18px;
      color: #6b7280;
    }

    .shop-button {
      display: inline-block;
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
      padding: 16px 40px;
      border-radius: 12px;
      font-weight: 700;
      font-size: 16px;
      text-decoration: none;
      transition: all 0.3s;
      margin-top: 24px;
    }

    .shop-button:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(37, 99, 235, 0.3);
    }

    .checkout-content {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 32px;
    }

    .checkout-form {
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    }

    .form-section h2 {
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 24px;
      color: #1a1a1a;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group.full-width {
      grid-column: 1 / -1;
    }

    .form-group label {
      font-weight: 600;
      margin-bottom: 8px;
      color: #374151;
      font-size: 14px;
    }

    .form-group input {
      padding: 12px 16px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 15px;
      transition: border-color 0.2s;
    }

    .form-group input:focus {
      outline: none;
      border-color: #2563eb;
    }

    .order-summary {
      background: white;
      padding: 32px;
      border-radius: 12px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      height: fit-content;
      position: sticky;
      top: 100px;
    }

    .order-summary h2 {
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 24px;
      color: #1a1a1a;
    }

    .summary-items {
      margin-bottom: 24px;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .item-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .item-name {
      font-weight: 600;
      color: #1a1a1a;
    }

    .item-qty {
      font-size: 14px;
      color: #6b7280;
    }

    .item-price {
      font-weight: 700;
      color: #2563eb;
    }

    .summary-divider {
      height: 1px;
      background: #e5e7eb;
      margin: 24px 0;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 16px;
      font-size: 16px;
      color: #4b5563;
    }

    .summary-row.total {
      font-size: 24px;
      font-weight: 700;
      color: #1a1a1a;
    }

    .place-order-button {
      width: 100%;
      padding: 18px;
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-weight: 700;
      font-size: 16px;
      cursor: pointer;
      transition: all 0.3s;
      margin-top: 16px;
    }

    .place-order-button:hover:not(:disabled) {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(37, 99, 235, 0.3);
    }

    .place-order-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    @media (max-width: 968px) {
      .checkout-content {
        grid-template-columns: 1fr;
      }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .order-summary {
        position: static;
      }
    }
  `]
})
export class CheckoutComponent implements OnInit {
  cartItems: any[] = [];
  loading = true;
  submitting = false;
  total = 0;

  shippingAddress = {
    fullName: '',
    email: '',
    address1: '',
    address2: '',
    city: '',
    state: '',
    postalCode: '',
    country: ''
  };

  constructor(
    private supabaseService: SupabaseService,
    private router: Router
  ) {}

  async ngOnInit() {
    const user = this.supabaseService.currentUserValue;
    if (!user) {
      this.router.navigate(['/auth']);
      return;
    }

    await this.loadCart();
  }

  async loadCart() {
    this.loading = true;
    const { data } = await this.supabaseService.getCartItems();
    this.cartItems = data || [];
    this.calculateTotal();
    this.loading = false;
  }

  calculateTotal() {
    this.total = this.cartItems.reduce((sum, item) =>
      sum + (item.products.price * item.quantity), 0
    );
  }

  async placeOrder() {
    if (!this.validateForm()) {
      alert('Please fill in all required fields');
      return;
    }

    this.submitting = true;

    const { data: order, error: orderError } = await this.supabaseService.createOrder(
      this.total,
      this.shippingAddress
    );

    if (orderError) {
      alert('Failed to create order');
      this.submitting = false;
      return;
    }

    const { error: itemsError } = await this.supabaseService.createOrderItems(
      order.id,
      this.cartItems
    );

    if (itemsError) {
      alert('Failed to create order items');
      this.submitting = false;
      return;
    }

    await this.supabaseService.clearCart();

    this.submitting = false;
    alert('Order placed successfully!');
    this.router.navigate(['/orders']);
  }

  validateForm(): boolean {
    return !!(
      this.shippingAddress.fullName &&
      this.shippingAddress.email &&
      this.shippingAddress.address1 &&
      this.shippingAddress.city &&
      this.shippingAddress.state &&
      this.shippingAddress.postalCode &&
      this.shippingAddress.country
    );
  }
}
