import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SupabaseService } from '../../../services/supabase.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home">
      <section class="hero">
        <div class="container">
          <div class="hero-content">
            <h1 class="hero-title">Welcome to ShopHub</h1>
            <p class="hero-subtitle">Discover amazing products at unbeatable prices</p>
            <a routerLink="/products" class="cta-button">Shop Now</a>
          </div>
        </div>
      </section>

      <section class="categories">
        <div class="container">
          <h2 class="section-title">Shop by Category</h2>
          <div class="category-grid">
            <div *ngFor="let category of categories"
                 class="category-card"
                 (click)="navigateToCategory(category.id)">
              <div class="category-image" [style.background-image]="'url(' + category.image_url + ')'"></div>
              <div class="category-info">
                <h3 class="category-name">{{ category.name }}</h3>
                <p class="category-desc">{{ category.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="featured">
        <div class="container">
          <h2 class="section-title">Featured Products</h2>
          <div class="product-grid">
            <div *ngFor="let product of featuredProducts" class="product-card">
              <div class="product-image" [style.background-image]="'url(' + product.image_url + ')'"></div>
              <div class="product-info">
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-price">\${{ product.price }}</p>
                <button (click)="viewProduct(product.id)" class="view-button">View Details</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home {
      min-height: 100vh;
    }

    .hero {
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
      padding: 120px 0 80px;
      text-align: center;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .hero-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .hero-title {
      font-size: 56px;
      font-weight: 800;
      margin: 0 0 24px;
      line-height: 1.2;
    }

    .hero-subtitle {
      font-size: 20px;
      margin: 0 0 40px;
      opacity: 0.95;
      line-height: 1.6;
    }

    .cta-button {
      display: inline-block;
      background: white;
      color: #2563eb;
      padding: 16px 48px;
      border-radius: 12px;
      font-weight: 700;
      font-size: 18px;
      text-decoration: none;
      transition: all 0.3s;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .cta-button:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .categories, .featured {
      padding: 80px 0;
    }

    .section-title {
      font-size: 36px;
      font-weight: 700;
      margin: 0 0 48px;
      text-align: center;
      color: #1a1a1a;
    }

    .category-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
    }

    .category-card {
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      cursor: pointer;
      transition: all 0.3s;
    }

    .category-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
    }

    .category-image {
      height: 200px;
      background-size: cover;
      background-position: center;
    }

    .category-info {
      padding: 24px;
    }

    .category-name {
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 8px;
      color: #1a1a1a;
    }

    .category-desc {
      font-size: 14px;
      color: #6b7280;
      margin: 0;
      line-height: 1.5;
    }

    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 32px;
    }

    .product-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      transition: all 0.3s;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
    }

    .product-image {
      height: 250px;
      background-size: cover;
      background-position: center;
    }

    .product-info {
      padding: 20px;
    }

    .product-name {
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 12px;
      color: #1a1a1a;
    }

    .product-price {
      font-size: 24px;
      font-weight: 700;
      color: #2563eb;
      margin: 0 0 16px;
    }

    .view-button {
      width: 100%;
      background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
      color: white;
      border: none;
      padding: 12px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 15px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .view-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
    }

    @media (max-width: 768px) {
      .hero-title {
        font-size: 36px;
      }

      .hero-subtitle {
        font-size: 16px;
      }

      .section-title {
        font-size: 28px;
      }

      .categories, .featured {
        padding: 48px 0;
      }
    }
  `]
})
export class HomeComponent implements OnInit {
  categories: any[] = [];
  featuredProducts: any[] = [];

  constructor(
    private supabaseService: SupabaseService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.loadCategories();
    await this.loadFeaturedProducts();
  }

  async loadCategories() {
    const { data } = await this.supabaseService.getCategories();
    this.categories = data || [];
  }

  async loadFeaturedProducts() {
    const { data } = await this.supabaseService.getProducts();
    this.featuredProducts = (data || []).slice(0, 4);
  }

  navigateToCategory(categoryId: string) {
    this.router.navigate(['/products'], { queryParams: { category: categoryId } });
  }

  viewProduct(productId: string) {
    this.router.navigate(['/products', productId]);
  }
}
