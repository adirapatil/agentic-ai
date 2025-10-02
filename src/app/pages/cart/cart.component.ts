import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="cart-page">
      <div class="container">
        <h1 class="page-title">Shopping Cart</h1>

        <div *ngIf="loading" class="loading">Loading cart...</div>

        <div *ngIf="!loading && cartItems.length === 0" class="empty-cart">
          <div class="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Add some products to get started!</p>
          <a routerLink="/products" class="shop-button">Shop Now</a>
        </div>

        <div *ngIf="!loading && cartItems.length > 0" class="cart-content">
          <div class="cart-items">
            <div *ngFor="let item of cartItems" class="cart-item">
              <div class="item-image" [style.background-image]="'url(' + item.products.image_url + ')'"></div>
              <div class="item-details">
                <h3 class="item-name">{{ item.products.name }}</h3>
                <p class="item-price">\${{ item.products.price }}</p>
              </div>
              <div class="item-quantity">
                <button (click)="updateQuantity(item, item.quantity - 1)" [disabled]="item.quantity <= 1">-</button>
                <span>{{ item.quantity }}</span>
                <button (click)="updateQuantity(item, item.quantity + 1)" [disabled]="item.quantity >= item.products.stock">+</button>
              </div>
              <div class="item-total">
                \${{ (item.products.price * item.quantity).toFixed(2) }}
              </div>
              <button (click)="removeItem(item.id)" class="remove-button">×</button>
            </div>
          </div>

          <div class="cart-summary">
            <h2 class="summary-title">Order Summary</h2>
            <div class="summary-row">
              <span>Subtotal</span>
              <span>\${{ subtotal.toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row total">
              <span>Total</span>
              <span>\${{ subtotal.toFixed(2) }}</span>
            </div>
            <button (click)="proceedToCheckout()" class="checkout-button">Proceed to Checkout</button>
            <a routerLink="/products" class="continue-shopping">Continue Shopping</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-page {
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

    .loading {
      text-align: center;
      padding: 80px 20px;
      font-size: 18px;
      color: #6b7280;
    }

    .empty-cart {
      text-align: center;
      padding: 80px 20px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    }

    .empty-icon {
      font-size: 80px;
      margin-bottom: 24px;
    }

    .empty-cart h2 {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 12px;
      color: #1a1a1a;
    }

    .empty-cart p {
      font-size: 16px;
      color: #6b7280;
      margin: 0 0 32px;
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
    }

    .shop-button:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(37, 99, 235, 0.3);
    }

    .cart-content {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 32px;
    }

    .cart-items {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .cart-item {
      display: grid;
      grid-template-columns: 120px 1fr auto auto auto;
      gap: 24px;
      align-items: center;
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    }

    .item-image {
      width: 120px;
      height: 120px;
      background-size: cover;
      background-position: center;
      border-radius: 8px;
    }

    .item-details {
      flex: 1;
    }

    .item-name {
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 8px;
      color: #1a1a1a;
    }

    .item-price {
      font-size: 16px;
      color: #6b7280;
      margin: 0;
    }

    .item-quantity {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #f3f4f6;
      padding: 8px 12px;
      border-radius: 8px;
    }

    .item-quantity button {
      width: 32px;
      height: 32px;
      border: none;
      background: white;
      border-radius: 6px;
      font-size: 18px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .item-quantity button:hover:not(:disabled) {
      background: #2563eb;
      color: white;
    }

    .item-quantity button:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .item-quantity span {
      min-width: 30px;
      text-align: center;
      font-weight: 600;
    }

    .item-total {
      font-size: 20px;
      font-weight: 700;
      color: #2563eb;
      min-width: 100px;
      text-align: right;
    }

    .remove-button {
      width: 40px;
      height: 40px;
      border: none;
      background: #fee2e2;
      color: #ef4444;
      border-radius: 8px;
      font-size: 24px;
      cursor: pointer;
      transition: all 0.2s;
      line-height: 1;
    }

    .remove-button:hover {
      background: #ef4444;
      color: white;
    }

    .cart-summary {
      background: white;
      padding: 32px;
      border-radius: 12px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      height: fit-content;
      position: sticky;
      top: 100px;
    }

    .summary-title {
      font-size: 24px;
      font-weight: 700;
      margin: 0 0 24px;
      color: #1a1a1a;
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

    .summary-divider {
      height: 1px;
      background: #e5e7eb;
      margin: 24px 0;
    }

    .checkout-button {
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
      margin-bottom: 16px;
    }

    .checkout-button:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(37, 99, 235, 0.3);
    }

    .continue-shopping {
      display: block;
      text-align: center;
      color: #6b7280;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }

    .continue-shopping:hover {
      color: #2563eb;
    }

    @media (max-width: 968px) {
      .cart-content {
        grid-template-columns: 1fr;
      }

      .cart-item {
        grid-template-columns: 80px 1fr;
        gap: 16px;
      }

      .item-image {
        width: 80px;
        height: 80px;
      }

      .item-quantity, .item-total {
        grid-column: 2;
      }

      .remove-button {
        grid-column: 2;
        justify-self: end;
      }

      .cart-summary {
        position: static;
      }
    }
  `]
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];
  loading = true;
  subtotal = 0;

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
    this.calculateSubtotal();
    this.loading = false;
  }

  calculateSubtotal() {
    this.subtotal = this.cartItems.reduce((sum, item) =>
      sum + (item.products.price * item.quantity), 0
    );
  }

  async updateQuantity(item: any, newQuantity: number) {
    if (newQuantity < 1 || newQuantity > item.products.stock) return;

    await this.supabaseService.updateCartItem(item.id, newQuantity);
    await this.loadCart();
  }

  async removeItem(itemId: string) {
    await this.supabaseService.removeFromCart(itemId);
    await this.loadCart();
  }

  proceedToCheckout() {
    this.router.navigate(['/checkout']);
  }
}
