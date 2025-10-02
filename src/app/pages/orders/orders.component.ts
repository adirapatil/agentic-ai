import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="orders-page">
      <div class="container">
        <h1 class="page-title">My Orders</h1>

        <div *ngIf="loading" class="loading">Loading orders...</div>

        <div *ngIf="!loading && orders.length === 0" class="empty-state">
          <div class="empty-icon">📦</div>
          <h2>No orders yet</h2>
          <p>Start shopping to see your orders here!</p>
          <a routerLink="/products" class="shop-button">Shop Now</a>
        </div>

        <div *ngIf="!loading && orders.length > 0" class="orders-list">
          <div *ngFor="let order of orders" class="order-card">
            <div class="order-header">
              <div class="order-info">
                <span class="order-id">Order #{{ order.id.slice(0, 8) }}</span>
                <span class="order-date">{{ formatDate(order.created_at) }}</span>
              </div>
              <span class="order-status" [class]="'status-' + order.status">{{ order.status }}</span>
            </div>

            <div class="order-items">
              <div *ngFor="let item of order.order_items" class="order-item">
                <div class="item-image" [style.background-image]="'url(' + item.products.image_url + ')'"></div>
                <div class="item-details">
                  <h4>{{ item.products.name }}</h4>
                  <p>Quantity: {{ item.quantity }}</p>
                </div>
                <div class="item-price">\${{ (item.price * item.quantity).toFixed(2) }}</div>
              </div>
            </div>

            <div class="order-footer">
              <div class="shipping-address">
                <strong>Shipping to:</strong>
                <p>{{ order.shipping_address.fullName }}</p>
                <p>{{ order.shipping_address.address1 }}</p>
                <p *ngIf="order.shipping_address.address2">{{ order.shipping_address.address2 }}</p>
                <p>{{ order.shipping_address.city }}, {{ order.shipping_address.state }} {{ order.shipping_address.postalCode }}</p>
                <p>{{ order.shipping_address.country }}</p>
              </div>
              <div class="order-total">
                <span>Total:</span>
                <span class="total-amount">\${{ order.total_amount }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .orders-page {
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

    .empty-state {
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

    .empty-state h2 {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 12px;
      color: #1a1a1a;
    }

    .empty-state p {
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

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .order-card {
      background: white;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 24px;
      border-bottom: 2px solid #f3f4f6;
    }

    .order-info {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .order-id {
      font-size: 20px;
      font-weight: 700;
      color: #1a1a1a;
    }

    .order-date {
      font-size: 14px;
      color: #6b7280;
    }

    .order-status {
      padding: 8px 20px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      text-transform: capitalize;
    }

    .status-pending {
      background: #fef3c7;
      color: #d97706;
    }

    .status-processing {
      background: #dbeafe;
      color: #2563eb;
    }

    .status-shipped {
      background: #e0e7ff;
      color: #6366f1;
    }

    .status-delivered {
      background: #d1fae5;
      color: #10b981;
    }

    .status-cancelled {
      background: #fee2e2;
      color: #ef4444;
    }

    .order-items {
      margin-bottom: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .order-item {
      display: grid;
      grid-template-columns: 80px 1fr auto;
      gap: 16px;
      align-items: center;
      padding: 16px;
      background: #f9fafb;
      border-radius: 12px;
    }

    .item-image {
      width: 80px;
      height: 80px;
      background-size: cover;
      background-position: center;
      border-radius: 8px;
    }

    .item-details h4 {
      font-size: 16px;
      font-weight: 600;
      margin: 0 0 4px;
      color: #1a1a1a;
    }

    .item-details p {
      font-size: 14px;
      color: #6b7280;
      margin: 0;
    }

    .item-price {
      font-size: 18px;
      font-weight: 700;
      color: #2563eb;
    }

    .order-footer {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 32px;
      padding-top: 24px;
      border-top: 2px solid #f3f4f6;
    }

    .shipping-address {
      font-size: 14px;
      color: #4b5563;
    }

    .shipping-address strong {
      display: block;
      margin-bottom: 8px;
      color: #1a1a1a;
      font-size: 15px;
    }

    .shipping-address p {
      margin: 2px 0;
    }

    .order-total {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
    }

    .order-total span:first-child {
      font-size: 14px;
      color: #6b7280;
      font-weight: 500;
    }

    .total-amount {
      font-size: 32px;
      font-weight: 800;
      color: #2563eb;
    }

    @media (max-width: 768px) {
      .order-card {
        padding: 24px;
      }

      .order-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .order-item {
        grid-template-columns: 60px 1fr;
        gap: 12px;
      }

      .item-image {
        width: 60px;
        height: 60px;
      }

      .item-price {
        grid-column: 2;
      }

      .order-footer {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .order-total {
        align-items: flex-start;
      }
    }
  `]
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];
  loading = true;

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

    await this.loadOrders();
  }

  async loadOrders() {
    this.loading = true;
    const { data } = await this.supabaseService.getOrders();
    this.orders = data || [];
    this.loading = false;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}
