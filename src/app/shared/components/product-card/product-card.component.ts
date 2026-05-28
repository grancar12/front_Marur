import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { Product } from '../../../core/models/models';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { FavoriteService } from '../../../core/services/favorite.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="card">
      <div class="card-img-wrap">
        @if (product.imageUrl) {
          <img [src]="product.imageUrl" [alt]="product.name" class="card-img" />
        } @else {
          <div class="card-img-placeholder">
            <span>⚙</span>
          </div>
        }
        <button class="fav-btn" [class.active]="isFav" (click)="toggleFav($event)">
          {{ isFav ? '♥' : '♡' }}
        </button>
      </div>
      <div class="card-body">
        <p class="card-cat">{{ product.categoryName }}</p>
        <h3 class="card-title">{{ product.name }}</h3>
        <p class="card-desc">{{ product.description }}</p>
        <div class="card-footer">
          <span class="card-price">$ {{ product.price | number:'1.0-0' }}</span>
          <button class="add-btn" (click)="addToCart($event)" [disabled]="adding">
            {{ adding ? '✓' : '+ Carrito' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      background: #fff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07);
      transition: transform 0.2s, box-shadow 0.2s;
      font-family: 'Segoe UI', sans-serif;
    }
    .card:hover { transform: translateY(-4px); box-shadow: 0 8px 28px rgba(0,0,0,0.12); }
    .card-img-wrap {
      position: relative;
      height: 180px;
      background: #f0f0ea;
    }
    .card-img { width: 100%; height: 100%; object-fit: cover; }
    .card-img-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 56px;
      color: #ccc;
    }
    .fav-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      border: none;
      border-radius: 0%;
      width: 34px;
      height: 34px;
      font-size: 40px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s;
      color: #676666;
    }
    .fav-btn.active { color: #e05555; }
    .fav-btn:hover { transform: scale(1.2); }
    .card-body { padding: 14px 16px 16px; }
    .card-cat {
      color: #2ecfab;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin: 0 0 4px;
    }
    .card-title {
      font-size: 15px;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0 0 6px;
      line-height: 1.3;
    }
    .card-desc {
      font-size: 12px;
      color: #777;
      margin: 0 0 12px;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .card-price {
      font-size: 16px;
      font-weight: 800;
      color: #1a1a1a;
    }
    .add-btn {
      background: #2ecfab;
      color: #1a1a1a;
      border: none;
      border-radius: 20px;
      padding: 6px 14px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.2s;
      font-family: 'Segoe UI', sans-serif;
    }
    .add-btn:hover { opacity: 0.85; }
    .add-btn:disabled { opacity: 0.6; cursor: default; }
  `]
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() cartAdded = new EventEmitter<void>();

  private auth: AuthService = inject(AuthService);
  private cart: CartService = inject(CartService);
  private favs: FavoriteService = inject(FavoriteService);
  private router: Router = inject(Router);

  adding = false;

  get isFav(): boolean {
    return this.favs.isFavorite(this.product.id);
  }

  toggleFav(e: Event): void {
    e.stopPropagation();
    if (!this.auth.isLoggedIn) { this.router.navigate(['/login']); return; }
    this.favs.toggle(this.product.id, this.product).subscribe();
  }

  addToCart(e: Event): void {
    e.stopPropagation();
    if (!this.auth.isLoggedIn) { this.router.navigate(['/login']); return; }
    this.adding = true;
    this.cart.addItem(this.product.id, 1).subscribe({
      next: () => {
        this.cartAdded.emit();
        setTimeout(() => (this.adding = false), 1200);
      },
      error: () => (this.adding = false)
    });
  }
}
