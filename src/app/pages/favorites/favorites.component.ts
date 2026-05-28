import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoriteService } from '../../core/services/favorite.service';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, ProductCardComponent],
  template: `
    <div class="page-wrap">
      <div class="page-header">
        <h1 class="page-title">Mis Favoritos</h1>
        <span class="page-count">{{ favs.favorites().length }} productos</span>
      </div>

      @if (favs.favorites().length === 0) {
        <div class="empty-state">
          <span class="empty-icon">♡</span>
          <h3>No tienes favoritos aún</h3>
          <p>Agrega productos a favoritos desde el catálogo</p>
          <a routerLink="/catalog" class="btn-primary">Ver Catálogo</a>
        </div>
      } @else {
        <div class="product-grid">
          @for (p of favs.favorites(); track p.id) {
            <app-product-card [product]="p" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; background: #e8e8e0; min-height: calc(100vh - 64px); }
    .page-wrap { max-width: 1100px; margin: 0 auto; padding: 40px 32px; }
    .page-header { display: flex; align-items: baseline; gap: 16px; margin-bottom: 32px; }
    .page-title { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0; }
    .page-count { font-size: 13px; color: #999; }
    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
    .empty-state { text-align: center; padding: 80px 0; }
    .empty-icon { font-size: 64px; display: block; margin-bottom: 16px; color: #ccc; }
    .empty-state h3 { font-size: 20px; color: #333; margin: 0 0 8px; }
    .empty-state p { color: #999; font-size: 14px; margin: 0 0 24px; }
    .btn-primary { background: #2ecfab; color: #1a1a1a; padding: 12px 28px; border-radius: 24px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; }
  `]
})
export class FavoritesComponent implements OnInit {
  favs = inject(FavoriteService);

  ngOnInit() {
    this.favs.load().subscribe();
  }
}
