import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { Product, Category } from '../../core/models/models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [FormsModule, ProductCardComponent],
  template: `
    <div class="catalog-layout">
      <aside class="sidebar">
        <h2 class="sidebar-title">Filtros</h2>
        <div class="filter-group">
          <label class="filter-label">Buscar</label>
          <input
            class="filter-input"
            type="text"
            placeholder="Nombre del producto..."
            [(ngModel)]="searchQuery"
            (input)="onSearch()"
          />
        </div>
        <div class="filter-group">
          <label class="filter-label">Categoría</label>
          <div class="cat-list">
            <button
              class="cat-btn"
              [class.active]="selectedCategory === null"
              (click)="selectCategory(null)"
            >Todas</button>
            @for (cat of categories(); track cat.id) {
              <button
                class="cat-btn"
                [class.active]="selectedCategory === cat.id"
                (click)="selectCategory(cat.id)"
              >{{ cat.name }}</button>
            }
          </div>
        </div>
      </aside>

      <main class="catalog-main">
        <div class="catalog-header">
          <h1 class="catalog-title">Catálogo</h1>
          <span class="result-count">{{ totalElements() }} productos</span>
        </div>

        @if (loading()) {
          <div class="loading-grid">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="skeleton-card"></div>
            }
          </div>
        } @else if (products().length === 0) {
          <div class="empty-state">
            <span class="empty-icon">🔍</span>
            <p>No se encontraron productos</p>
          </div>
        } @else {
          <div class="product-grid">
            @for (p of products(); track p.id) {
              <app-product-card [product]="p" />
            }
          </div>
          @if (totalPages() > 1) {
            <div class="pagination">
              <button class="page-btn" [disabled]="currentPage() === 0" (click)="goToPage(currentPage() - 1)">← Anterior</button>
              @for (p of pageArray(); track p) {
                <button class="page-btn" [class.active]="p === currentPage()" (click)="goToPage(p)">{{ p + 1 }}</button>
              }
              <button class="page-btn" [disabled]="currentPage() === totalPages() - 1" (click)="goToPage(currentPage() + 1)">Siguiente →</button>
            </div>
          }
        }
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; }
    .catalog-layout {
      display: flex;
      gap: 0;
      min-height: calc(100vh - 64px);
    }
    .sidebar {
      width: 240px;
      flex-shrink: 0;
      background: #fff;
      padding: 32px 24px;
      border-right: 1px solid #e8e8e0;
      position: sticky;
      top: 64px;
      height: calc(100vh - 64px);
      overflow-y: auto;
    }
    .sidebar-title {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #999;
      margin: 0 0 24px;
    }
    .filter-group { margin-bottom: 28px; }
    .filter-label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      color: #333;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .filter-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 10px;
      font-size: 13px;
      font-family: 'Segoe UI', sans-serif;
      outline: none;
      transition: border-color 0.2s;
      box-sizing: border-box;
    }
    .filter-input:focus { border-color: #2ecfab; }
    .cat-list { display: flex; flex-direction: column; gap: 4px; }
    .cat-btn {
      text-align: left;
      background: transparent;
      border: none;
      padding: 8px 12px;
      border-radius: 10px;
      font-size: 13px;
      font-family: 'Segoe UI', sans-serif;
      cursor: pointer;
      color: #555;
      transition: background 0.15s, color 0.15s;
    }
    .cat-btn:hover, .cat-btn.active {
      background: rgba(46,207,171,0.12);
      color: #2ecfab;
      font-weight: 600;
    }
    .catalog-main { flex: 1; padding: 32px; background: #e8e8e0; }
    .catalog-header {
      display: flex;
      align-items: baseline;
      gap: 16px;
      margin-bottom: 24px;
    }
    .catalog-title { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0; }
    .result-count { font-size: 13px; color: #999; }
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 20px;
    }
    .loading-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 20px;
    }
    .skeleton-card {
      height: 320px;
      background: #fff;
      border-radius: 16px;
      animation: shimmer 1.4s ease-in-out infinite;
      background: linear-gradient(90deg, #f0f0ea 25%, #e0e0d8 50%, #f0f0ea 75%);
      background-size: 200% 100%;
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .empty-state {
      text-align: center;
      padding: 80px 0;
      color: #999;
    }
    .empty-icon { font-size: 56px; display: block; margin-bottom: 16px; }
    .empty-state p { font-size: 16px; }
    .pagination {
      display: flex;
      gap: 8px;
      justify-content: center;
      margin-top: 40px;
      flex-wrap: wrap;
    }
    .page-btn {
      background: #fff;
      border: 1px solid #ddd;
      border-radius: 10px;
      padding: 8px 14px;
      font-size: 13px;
      cursor: pointer;
      font-family: 'Segoe UI', sans-serif;
      transition: all 0.15s;
    }
    .page-btn:hover:not(:disabled) { border-color: #2ecfab; color: #2ecfab; }
    .page-btn.active { background: #2ecfab; border-color: #2ecfab; color: #fff; font-weight: 700; }
    .page-btn:disabled { opacity: 0.4; cursor: default; }
    @media (max-width: 768px) {
      .catalog-layout { flex-direction: column; }
      .sidebar { width: 100%; height: auto; position: static; border-right: none; border-bottom: 1px solid #e0e0e0; padding: 20px; }
      .cat-list { flex-direction: row; flex-wrap: wrap; }
    }
  `]
})
export class CatalogComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  totalElements = signal(0);
  totalPages = signal(0);
  currentPage = signal(0);
  pageArray = signal<number[]>([]);
  selectedCategory: number | null = null;
  searchQuery = '';
  private searchTimeout: any;

  ngOnInit() {
    this.categoryService.getAll().subscribe(cats => this.categories.set(cats));
    this.loadProducts();
  }

  loadProducts() {
    this.loading.set(true);
    this.productService.getProducts({
      categoryId: this.selectedCategory ?? undefined,
      search: this.searchQuery || undefined,
      page: this.currentPage(),
      size: 12
    }).subscribe(res => {
      this.products.set(res.content);
      this.totalElements.set(res.totalElements);
      this.totalPages.set(res.totalPages);
      this.pageArray.set(Array.from({ length: res.totalPages }, (_, i) => i));
      this.loading.set(false);
    });
  }

  selectCategory(id: number | null) {
    this.selectedCategory = id;
    this.currentPage.set(0);
    this.loadProducts();
  }

  onSearch() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(0);
      this.loadProducts();
    }, 400);
  }

  goToPage(p: number) {
    this.currentPage.set(p);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
