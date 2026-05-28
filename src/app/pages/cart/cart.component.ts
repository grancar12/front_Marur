import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { CartItem } from '../../core/models/models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="page-wrap">
      <div class="page-header">
        <h1 class="page-title">Mi Carrito</h1>
        @if ((cart.cart()?.items?.length ?? 0) > 0) {
          <button class="clear-btn" (click)="clearCart()">Vaciar carrito</button>
        }
      </div>

      @if (loading()) {
        <div class="loading-state">Cargando carrito...</div>
      } @else if (!cart.cart() || cart.cart()!.items.length === 0) {
        <div class="empty-state">
          <span class="empty-icon">🛒</span>
          <h3>Tu carrito está vacío</h3>
          <p>Agrega productos desde el catálogo</p>
          <a routerLink="/catalog" class="btn-primary">Ver Catálogo</a>
        </div>
      } @else {
        <div class="cart-layout">
          <div class="cart-items">
            @for (item of cart.cart()!.items; track item.id) {
              <div class="cart-row">
                <div class="cart-img">
                  @if (item.productImage) {
                    <img [src]="item.productImage" [alt]="item.productName" />
                  } @else {
                    <span>⚙</span>
                  }
                </div>
                <div class="cart-info">
                  <h4 class="cart-product-name">{{ item.productName }}</h4>
                  <p class="cart-unit-price">$ {{ item.unitPrice | number:'1.0-0' }} c/u</p>
                </div>
                <div class="cart-qty">
                  <button class="qty-btn" (click)="changeQty(item, -1)" [disabled]="item.quantity <= 1">−</button>
                  <span class="qty-val">{{ item.quantity }}</span>
                  <button class="qty-btn" (click)="changeQty(item, 1)">+</button>
                </div>
                <div class="cart-subtotal">$ {{ item.subtotal | number:'1.0-0' }}</div>
                <button class="remove-btn" (click)="removeItem(item.id)">✕</button>
              </div>
            }
          </div>
          <div class="cart-summary">
            <h3 class="summary-title">Resumen</h3>
            <div class="summary-row">
              <span>Subtotal</span>
              <span>$ {{ cart.cart()!.total | number:'1.0-0' }}</span>
            </div>
            <div class="summary-row">
              <span>Envío</span>
              <span class="free-ship">Por coordinar</span>
            </div>
            <div class="summary-total">
              <span>Total</span>
              <span>$ {{ cart.cart()!.total | number:'1.0-0' }}</span>
            </div>
            <a routerLink="/checkout" class="checkout-btn">Ir al Checkout →</a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; background: #e8e8e0; min-height: calc(100vh - 64px); }
    .page-wrap { max-width: 1100px; margin: 0 auto; padding: 40px 32px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; }
    .page-title { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0; }
    .clear-btn { background: transparent; border: 1px solid #ccc; color: #888; padding: 8px 16px; border-radius: 20px; cursor: pointer; font-size: 13px; font-family: 'Segoe UI', sans-serif; transition: all 0.2s; }
    .clear-btn:hover { border-color: #e05; color: #e05; }
    .loading-state { text-align: center; padding: 60px; color: #999; font-size: 15px; }
    .empty-state { text-align: center; padding: 80px 0; }
    .empty-icon { font-size: 64px; display: block; margin-bottom: 16px; }
    .empty-state h3 { font-size: 20px; color: #333; margin: 0 0 8px; }
    .empty-state p { color: #999; font-size: 14px; margin: 0 0 24px; }
    .btn-primary { background: #2ecfab; color: #1a1a1a; padding: 12px 28px; border-radius: 24px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; }
    .cart-layout { display: grid; grid-template-columns: 1fr 300px; gap: 24px; align-items: start; }
    .cart-items { display: flex; flex-direction: column; gap: 12px; }
    .cart-row { background: #fff; border-radius: 14px; padding: 16px 20px; display: flex; align-items: center; gap: 16px; }
    .cart-img { width: 64px; height: 64px; border-radius: 10px; background: #f0f0ea; display: flex; align-items: center; justify-content: center; font-size: 28px; color: #ccc; overflow: hidden; flex-shrink: 0; }
    .cart-img img { width: 100%; height: 100%; object-fit: cover; }
    .cart-info { flex: 1; }
    .cart-product-name { font-size: 14px; font-weight: 700; color: #1a1a1a; margin: 0 0 4px; }
    .cart-unit-price { font-size: 12px; color: #999; margin: 0; }
    .cart-qty { display: flex; align-items: center; gap: 10px; }
    .qty-btn { width: 28px; height: 28px; border-radius: 50%; border: 1px solid #ddd; background: #f5f5f5; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
    .qty-btn:hover:not(:disabled) { border-color: #2ecfab; color: #2ecfab; }
    .qty-btn:disabled { opacity: 0.4; cursor: default; }
    .qty-val { font-size: 15px; font-weight: 700; min-width: 28px; text-align: center; }
    .cart-subtotal { font-size: 15px; font-weight: 700; color: #1a1a1a; min-width: 80px; text-align: right; }
    .remove-btn { background: transparent; border: none; color: #ccc; font-size: 16px; cursor: pointer; padding: 4px 8px; border-radius: 6px; transition: color 0.15s; }
    .remove-btn:hover { color: #e05; }
    .cart-summary { background: #fff; border-radius: 16px; padding: 24px; }
    .summary-title { font-size: 16px; font-weight: 800; color: #1a1a1a; margin: 0 0 20px; }
    .summary-row { display: flex; justify-content: space-between; font-size: 14px; color: #555; margin-bottom: 12px; }
    .free-ship { color: #2ecfab; font-weight: 600; }
    .summary-total { display: flex; justify-content: space-between; font-size: 18px; font-weight: 800; color: #1a1a1a; margin: 16px 0 24px; padding-top: 16px; border-top: 1px solid #eee; }
    .checkout-btn { display: block; text-align: center; background: #2ecfab; color: #1a1a1a; padding: 14px; border-radius: 24px; text-decoration: none; font-weight: 700; font-size: 15px; transition: opacity 0.2s; }
    .checkout-btn:hover { opacity: 0.85; }
    @media (max-width: 768px) { .cart-layout { grid-template-columns: 1fr; } .cart-row { flex-wrap: wrap; } }
  `]
})
export class CartComponent implements OnInit {
  cart = inject(CartService);
  loading = signal(true);

  ngOnInit() {
    this.cart.load().subscribe({ next: () => this.loading.set(false), error: () => this.loading.set(false) });
  }

  changeQty(item: CartItem, delta: number) {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    this.cart.updateItem(item.id, newQty).subscribe();
  }

  removeItem(itemId: number) {
    this.cart.removeItem(itemId).subscribe();
  }

  clearCart() {
    this.cart.clear().subscribe();
  }
}
