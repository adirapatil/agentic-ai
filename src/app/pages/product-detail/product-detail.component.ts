import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="product-detail-page">
      <div class="container">
        <a routerLink="/products" class="back-link">← Back to Products</a>

        <div *ngIf="loading" class="loading">Loading product...</div>

        <div *ngIf="!loading && !product" class="empty-state">
          <p>Product not found.</p>
        </div>

        <div *ngIf="!loading && product" class="product-detail">
          <div class="product-gallery">
            <div class="main-image" [style.background-image]="'url(' + product.image_url + ')'"></div>
          </div>

          <div class="product-details">
            <span class="product-category">{{ product.categories?.name || 'Uncategorized' }}</span>
            <h1 class="product-title">{{ product.name }}</h1>
            <div class="product-price">\${{ product.price }}</div>

            <div class="stock-info" [class.out-of-stock]="product.stock === 0">
              <span *ngIf="product.stock > 0">✓ In Stock ({{ product.stock }} available)</span>
              <span *ngIf="product.stock === 0">✗ Out of Stock</span>
            </div>

            <p class="product-description">{{ product.description }}</p>

            <div class="quantity-selector">
              <label>Quantity:</label>
              <div class="quantity-controls">
                <button (click)="decreaseQuantity()" [disabled]="quantity <= 1">-</button>
                <input type="number" [(ngModel)]="quantity" min="1" [max]="product.stock" />
                <button (click)="increaseQuantity()" [disabled]="quantity >= product.stock">+</button>
              </div>
            </div>

            <button
              (click)="addToCart()"
              [disabled]="product.stock === 0"
              class="add-to-cart-btn">
              {{ product.stock > 0 ? 'Add to Cart' : 'Out of Stock' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .product-detail-page {
      min-height: 100vh;
      padding: 48px 0;
      background: #f9fafb;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      color: #6b7280;
      text-decoration: none;
      font-weight: 500;
      margin-bottom: 32px;
      transition: color 0.2s;
    }

    .back-link:hover {
      color: #2563eb;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 80px 20px;
      font-size: 18px;
      color: #6b7280;
    }

    .product-detail {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 64px;
      background: white;
      border-radius: 16px;
      padding: 48px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
    }

    .product-gallery {
      position: sticky;
      top: 100px;
      height: fit-content;
    }

    .main-image {
      width: 100%;
      height: 500px;
      background-size: cover;
      background-position: center;
      border-radius: 12px;
    }

    .product-details {
      display: flex;
      flex-direction: column;
    }

    .product-category {
      display: inline-block;
      background: #eff6ff;
      color: #2563eb;
      padding: 6px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 16px;
      align-self: flex-start;
    }

    .product-title {
      font-size: 40px;
      font-weight: 800;
      margin: 0 0 24px;
      color: #1a1a1a;
      line-height: 1.2;
    }

    .product-price {
      font-size: 48px;
      font-weight: 800;
      color: #2563eb;
      margin-bottom: 24px;
    }

    .stock-info {
      display: inline-flex;
      align-items: center;
      padding: 12px 20px;
      background: #d1fae5;
      color: #10b981;
      border-radius: 8px;
      font-weight: 600;
      margin-bottom: 32px;
      align-self: flex-start;
    }

    .stock-info.out-of-stock {
      background: #fee2e2;
      color: #ef4444;
    }

    .product-description {
      font-size: 16px;
      line-height: 1.8;
      color: #4b5563;
      margin: 0 0 40px;
    }

    .quantity-selector {
      margin-bottom: 32px;
    }

    .quantity-selector label {
      display: block;
      font-weight: 600;
      margin-bottom: 12px;
      color: #1a1a1a;
    }

    .quantity-controls {
      display: flex;
      align-items: center;
      gap: 16px;
      max-width: 200px;
    }

    .quantity-controls button {
      width: 40px;
      height: 40px;
      border: 2px solid #e5e7eb;
      background: white;
      border-radius: 8px;
      font-size: 20px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .quantity-controls button:hover:not(:disabled) {
      border-color: #2563eb;
      color: #2563eb;
    }

    .quantity-controls button:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .quantity-controls input {
      flex: 1;
      height: 40px;
      text-align: center;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 16px;
      font-weight: 600;
    }

    .quantity-controls input:focus {
      outline: none;
      border-color: #2563eb;
    }

    .add-to-cart-btn {
      width: 100%;
      padding: 20px;
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-weight: 700;
      font-size: 18px;
      cursor: pointer;
      transition: all 0.3s;
    }

    .add-to-cart-btn:hover:not(:disabled) {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(37, 99, 235, 0.3);
    }

    .add-to-cart-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    @media (max-width: 968px) {
      .product-detail {
        grid-template-columns: 1fr;
        gap: 40px;
        padding: 32px 24px;
      }

      .product-gallery {
        position: static;
      }

      .main-image {
        height: 400px;
      }

      .product-title {
        font-size: 32px;
      }

      .product-price {
        font-size: 36px;
      }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: any = null;
  loading = true;
  quantity = 1;
  productId = '';

  constructor(
    private supabaseService: SupabaseService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    this.route.params.subscribe(params => {
      this.productId = params['id'];
      this.loadProduct();
    });
  }

  async loadProduct() {
    this.loading = true;
    const { data } = await this.supabaseService.getProduct(this.productId);
    this.product = data;
    this.loading = false;
  }

  increaseQuantity() {
    if (this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decreaseQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  async addToCart() {
    const user = this.supabaseService.currentUserValue;
    if (!user) {
      this.router.navigate(['/auth']);
      return;
    }

    const { error } = await this.supabaseService.addToCart(this.productId, this.quantity);
    if (!error) {
      alert('Product added to cart!');
      this.router.navigate(['/cart']);
    }
  }
}
