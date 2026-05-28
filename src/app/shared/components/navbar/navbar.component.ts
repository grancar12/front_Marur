import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { FavoriteService } from '../../../core/services/favorite.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <a class="brand" routerLink="/">
        <img src="IMG/LOGOMARUR2kk.png" alt="MARUR" class="brand-icon" />
      </a>
      <div class="nav-links">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"
          >Inicio</a
        >
        <a routerLink="/catalog" routerLinkActive="active">Catálogo</a>
        @if (auth.isLoggedIn) {
          <a routerLink="/favorites" routerLinkActive="active">Favoritos</a>
          <a routerLink="/orders" routerLinkActive="active">Mis Pedidos</a>
          @if (auth.isAdmin) {
            <a routerLink="/admin" routerLinkActive="active" class="admin-link">Admin</a>
          }
        }
      </div>
      <div class="nav-actions">
        @if (auth.isLoggedIn) {
          <a routerLink="/cart" class="cart-btn">
            <span class="cart-icon">🛒</span>
            @if (cart.itemCount() > 0) {
              <span class="badge">{{ cart.itemCount() }}</span>
            }
          </a>
          <span class="user-name">{{ auth.user()?.name }}</span>
          <button class="logout-btn" (click)="auth.logout()">Salir</button>
        } @else {
          <a routerLink="/login" class="login-btn">Ingresar</a>
        }
      </div>
    </nav>
  `,
  styles: [
    `
      .navbar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0 32px;
        height: 64px;
        background: #1a1a1a;
        position: sticky;
        top: 0;
        z-index: 100;
        box-shadow: 0 2px 16px rgba(0, 0, 0, 0.3);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
        text-decoration: none;
        color: #2ecfab;
        font-weight: 800;
        font-size: 20px;
        letter-spacing: 2px;
        margin-right: 8px;
      }
      .brand-icon {
        font-size: 24px;
        width: 150px;
        height: 150px;
        object-fit: contain;
      }
      @media (max-width: 480px) {
        .brand-icon {
          width: 28px;
          height: 28px;
        }
        .brand {
          font-size: 18px;
        }
      }
      .nav-links {
        display: flex;
        gap: 4px;
        flex: 1;
      }
      .nav-links a {
        color: #ccc;
        text-decoration: none;
        padding: 6px 14px;
        border-radius: 20px;
        font-size: 14px;
        font-family: 'Segoe UI', sans-serif;
        transition:
          background 0.2s,
          color 0.2s;
      }
      .nav-links a:hover,
      .nav-links a.active {
        background: rgba(46, 207, 171, 0.15);
        color: #2ecfab;
      }
      .admin-link {
        color: #f0c040 !important;
      }
      .admin-link:hover,
      .admin-link.active {
        background: rgba(240, 192, 64, 0.15) !important;
        color: #f0c040 !important;
      }
      .nav-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .cart-btn {
        position: relative;
        font-size: 22px;
        text-decoration: none;
        cursor: pointer;
        display: flex;
        align-items: center;
      }
      .cart-icon {
        line-height: 1;
      }
      .badge {
        position: absolute;
        top: -6px;
        right: -8px;
        background: #2ecfab;
        color: #1a1a1a;
        border-radius: 50%;
        width: 18px;
        height: 18px;
        font-size: 11px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .user-name {
        color: #aaa;
        font-size: 13px;
        font-family: 'Segoe UI', sans-serif;
        max-width: 120px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .logout-btn {
        background: transparent;
        border: 1px solid #444;
        color: #ccc;
        padding: 6px 16px;
        border-radius: 20px;
        cursor: pointer;
        font-size: 13px;
        font-family: 'Segoe UI', sans-serif;
        transition:
          border-color 0.2s,
          color 0.2s;
      }
      .logout-btn:hover {
        border-color: #2ecfab;
        color: #2ecfab;
      }
      .login-btn {
        background: #2ecfab;
        color: #1a1a1a;
        padding: 8px 20px;
        border-radius: 24px;
        text-decoration: none;
        font-weight: 700;
        font-size: 13px;
        font-family: 'Segoe UI', sans-serif;
        transition: opacity 0.2s;
      }
      .login-btn:hover {
        opacity: 0.85;
      }
      @media (max-width: 768px) {
        .navbar {
          padding: 0 16px;
          gap: 12px;
        }
        .user-name {
          display: none;
        }
        .nav-links a {
          padding: 6px 10px;
          font-size: 12px;
        }
      }
    `,
  ],
})
export class NavbarComponent {
  readonly auth: AuthService = inject(AuthService);
  readonly cart: CartService = inject(CartService);
  readonly favorites: FavoriteService = inject(FavoriteService);
}
