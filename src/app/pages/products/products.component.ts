import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="products-page">
      <div class="container">
        <div class="page-header">
          <h1 class="page-title">All Products</h1>
          <div class="filters">
            <select (change)="onCategoryChange($event)" class="category-select">
              <option value="">All Categories</option>
              <option *ngFor="let category of categories" [value]="category.id">
                {{ category.name }}
              </option>
            </select>
          </div>
        </div>

        <div *ngIf="loading" class="loading">Loading products...</div>

        <div *ngIf="!loading && products.length === 0" class="empty-state">
          <p>No products found.</p>
        </div>

        <div *ngIf="!loading && products.length > 0" class="products-grid">
          <div *ngFor="let product of products" class="product-card">
            <div class="product-image" [style.background-image]="'url(' + product.image_url + ')'"></div>
            <div class="product-info">
              <span class="product-category">{{ product.categories?.name || 'Uncategorized' }}</span>
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-description">{{ product.description }}</p>
              <div class="product-footer">
                <span class="product-price">\${{ product.price }}</span>
                <span class="product-stock" [class.out-of-stock]="product.stock === 0">
                  {{ product.stock > 0 ? 'In Stock: ' + product.stock : 'Out of Stock' }}
                </span>
              </div>
              <div class="product-actions">
                <button (click)="viewProduct(product.id)" class="btn-primary">View Details</button>
                <button
                  (click)="addToCart(product.id)"
                  [disabled]="product.stock === 0"
                  class="btn-secondary">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .products-page {
      min-height: 100vh;
      padding: 48px 0;
      background: #f9fafb;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 48px;
      flex-wrap: wrap;
      gap: 24px;
    }

    .page-title {
      font-size: 40px;
      font-weight: 800;
      margin: 0;
      color: #1a1a1a;
    }

    .filters {
      display: flex;
      gap: 16px;
    }

    .category-select {
      padding: 12px 20px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      font-size: 15px;
      font-weight: 500;
      background: white;
      cursor: pointer;
      transition: all 0.2s;
    }

    .category-select:hover {
      border-color: #2563eb;
    }

    .category-select:focus {
      outline: none;
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .loading, .empty-state {
      text-align: center;
      padding: 80px 20px;
      font-size: 18px;
      color: #6b7280;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 32px;
    }

    .product-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      transition: all 0.3s;
      display: flex;
      flex-direction: column;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
    }

    .product-image {
      height: 240px;
      background-size: cover;
      background-position: center;
    }

    .product-info {
      padding: 20px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .product-category {
      display: inline-block;
      background: #eff6ff;
      color: #2563eb;
      padding: 4px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 12px;
      align-self: flex-start;
    }

    .product-name {
      font-size: 18px;
      font-weight: 700;
      margin: 0 0 8px;
      color: #1a1a1a;
    }

    .product-description {
      font-size: 14px;
      color: #6b7280;
      margin: 0 0 16px;
      line-height: 1.6;
      flex: 1;
    }

    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
    }

    .product-price {
      font-size: 28px;
      font-weight: 800;
      color: #2563eb;
    }

    .product-stock {
      font-size: 13px;
      font-weight: 600;
      color: #10b981;
      background: #d1fae5;
      padding: 4px 12px;
      border-radius: 6px;
    }

    .product-stock.out-of-stock {
      color: #ef4444;
      background: #fee2e2;
    }

    .product-actions {
      display: flex;
      gap: 8px;
    }

    .btn-primary, .btn-secondary {
      flex: 1;
      padding: 12px;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary {
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
    }

    .btn-secondary {
      background: #f3f4f6;
      color: #1a1a1a;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #e5e7eb;
    }

    .btn-secondary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .page-title {
        font-size: 32px;
      }

      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 24px;
      }
    }
  `]
})
export class ProductsComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  loading = true;
  selectedCategory = '';

  constructor(
    private supabaseService: SupabaseService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    await this.loadCategories();

    this.route.queryParams.subscribe(params => {
      this.selectedCategory = params['category'] || '';
      this.loadProducts();
    });
  }

  async loadCategories() {
    const { data } = await this.supabaseService.getCategories();
    this.categories = data || [];
  }

  async loadProducts() {
    this.loading = true;
    const { data } = await this.supabaseService.getProducts(this.selectedCategory || undefined);
    this.products = data || [];
    this.loading = false;
  }

  onCategoryChange(event: any) {
    const categoryId = event.target.value;
    this.router.navigate(['/products'], {
      queryParams: categoryId ? { category: categoryId } : {}
    });
  }

  viewProduct(productId: string) {
    this.router.navigate(['/products', productId]);
  }

  async addToCart(productId: string) {
    const user = this.supabaseService.currentUserValue;
    if (!user) {
      this.router.navigate(['/auth']);
      return;
    }

    const { error } = await this.supabaseService.addToCart(productId, 1);
    if (!error) {
      alert('Product added to cart!');
    }
  }
}
