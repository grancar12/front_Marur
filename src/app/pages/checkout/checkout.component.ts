import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';

type PaymentMethod = 'NEQUI' | 'PSE' | 'BANCOLOMBIA_TRANSFER';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [FormsModule, RouterLink, DecimalPipe],
  template: `
    <div class="page-wrap">
      <div class="page-header">
        <a routerLink="/cart" class="back-link">← Volver al carrito</a>
        <h1 class="page-title">Checkout</h1>
      </div>

      @if (!cart.cart() || cart.cart()!.items.length === 0) {
        <div class="empty-state">
          <span>Tu carrito está vacío.</span>
          <a routerLink="/catalog" class="btn-primary" style="margin-top:16px;display:inline-block">Ver Catálogo</a>
        </div>
      } @else {
        <div class="checkout-layout">
          <div class="checkout-form">
            <div class="form-section">
              <h2 class="section-title">📍 Dirección de Envío</h2>
              <textarea
                class="address-input"
                rows="3"
                [(ngModel)]="shippingAddress"
                placeholder="Ingresa tu dirección completa, barrio, ciudad y municipio..."
              ></textarea>
            </div>

            <div class="form-section">
              <h2 class="section-title">💳 Método de Pago</h2>
              <div class="payment-methods">
                @for (m of methods; track m.value) {
                  <button
                    class="method-card"
                    [class.selected]="selectedMethod === m.value"
                    (click)="selectedMethod = m.value"
                  >
                    <span class="method-icon">{{ m.icon }}</span>
                    <div class="method-info">
                      <strong>{{ m.label }}</strong>
                      <span>{{ m.desc }}</span>
                    </div>
                    <span class="method-check">{{ selectedMethod === m.value ? '✓' : '' }}</span>
                  </button>
                }
              </div>
            </div>

            @if (error()) {
              <div class="alert-error">{{ error() }}</div>
            }

            <button class="submit-btn" (click)="placeOrder()" [disabled]="submitting()">
              {{ submitting() ? 'Procesando...' : 'Confirmar y Pagar →' }}
            </button>
          </div>

          <div class="order-summary">
            <h3 class="summary-title">Resumen del Pedido</h3>
            @for (item of cart.cart()!.items; track item.id) {
              <div class="summary-item">
                <span class="summary-item-name">{{ item.productName }}</span>
                <span class="summary-item-qty">x{{ item.quantity }}</span>
                <span class="summary-item-price">$ {{ item.subtotal | number:'1.0-0' }}</span>
              </div>
            }
            <div class="summary-divider"></div>
            <div class="summary-total">
              <span>Total</span>
              <span>$ {{ cart.cart()!.total | number:'1.0-0' }}</span>
            </div>
            <p class="summary-note">Serás redirigido a Wompi para completar el pago de forma segura.</p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; background: #e8e8e0; min-height: calc(100vh - 64px); }
    .page-wrap { max-width: 1000px; margin: 0 auto; padding: 40px 32px; }
    .page-header { margin-bottom: 32px; }
    .back-link { color: #2ecfab; text-decoration: none; font-size: 13px; font-weight: 600; display: inline-block; margin-bottom: 12px; }
    .page-title { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0; }
    .empty-state { text-align: center; padding: 60px 0; color: #999; }
    .checkout-layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; align-items: start; }
    .form-section { background: #fff; border-radius: 16px; padding: 28px; margin-bottom: 20px; }
    .section-title { font-size: 16px; font-weight: 800; color: #1a1a1a; margin: 0 0 20px; }
    .address-input { width: 100%; padding: 14px 16px; border: 1px solid #e0e0e0; border-radius: 12px; font-size: 14px; font-family: 'Segoe UI', sans-serif; outline: none; resize: vertical; transition: border-color 0.2s; box-sizing: border-box; }
    .address-input:focus { border-color: #2ecfab; box-shadow: 0 0 0 3px rgba(46,207,171,0.1); }
    .payment-methods { display: flex; flex-direction: column; gap: 10px; }
    .method-card { display: flex; align-items: center; gap: 14px; padding: 16px 20px; border: 2px solid #e0e0e0; border-radius: 14px; background: #f8f8f4; cursor: pointer; transition: all 0.2s; text-align: left; font-family: 'Segoe UI', sans-serif; }
    .method-card:hover { border-color: #2ecfab; }
    .method-card.selected { border-color: #2ecfab; background: rgba(46,207,171,0.06); }
    .method-icon { font-size: 28px; flex-shrink: 0; }
    .method-info { flex: 1; display: flex; flex-direction: column; }
    .method-info strong { font-size: 14px; color: #1a1a1a; }
    .method-info span { font-size: 12px; color: #888; margin-top: 2px; }
    .method-check { color: #2ecfab; font-size: 18px; font-weight: 800; min-width: 20px; }
    .alert-error { background: #fff0f0; border: 1px solid #fcc; color: #c33; border-radius: 10px; padding: 12px 16px; font-size: 13px; margin-bottom: 16px; }
    .submit-btn { width: 100%; background: #2ecfab; color: #1a1a1a; border: none; border-radius: 24px; padding: 16px; font-size: 16px; font-weight: 700; font-family: 'Segoe UI', sans-serif; cursor: pointer; transition: opacity 0.2s; }
    .submit-btn:hover { opacity: 0.85; }
    .submit-btn:disabled { opacity: 0.5; cursor: default; }
    .order-summary { background: #fff; border-radius: 16px; padding: 28px; position: sticky; top: 80px; }
    .summary-title { font-size: 16px; font-weight: 800; color: #1a1a1a; margin: 0 0 20px; }
    .summary-item { display: flex; gap: 8px; align-items: center; margin-bottom: 10px; font-size: 13px; }
    .summary-item-name { flex: 1; color: #555; }
    .summary-item-qty { color: #999; }
    .summary-item-price { font-weight: 600; color: #1a1a1a; }
    .summary-divider { border: none; border-top: 1px solid #eee; margin: 16px 0; }
    .summary-total { display: flex; justify-content: space-between; font-size: 18px; font-weight: 800; color: #1a1a1a; margin-bottom: 16px; }
    .summary-note { font-size: 11px; color: #aaa; text-align: center; line-height: 1.5; margin: 0; }
    .btn-primary { background: #2ecfab; color: #1a1a1a; padding: 12px 28px; border-radius: 24px; text-decoration: none; font-weight: 700; font-size: 14px; }
    @media (max-width: 768px) { .checkout-layout { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutComponent implements OnInit {
  cart = inject(CartService);
  private orders = inject(OrderService);

  shippingAddress = '';
  selectedMethod: PaymentMethod = 'NEQUI';
  submitting = signal(false);
  error = signal('');

  methods = [
    { value: 'NEQUI' as PaymentMethod, icon: '📱', label: 'Nequi', desc: 'Paga con tu billetera digital Nequi' },
    { value: 'PSE' as PaymentMethod, icon: '🏦', label: 'PSE', desc: 'Débito bancario en línea' },
    { value: 'BANCOLOMBIA_TRANSFER' as PaymentMethod, icon: '🏛', label: 'Bancolombia Transfer', desc: 'Transferencia Bancolombia QR' },
  ];

  ngOnInit() {
    if (!this.cart.cart()) {
      this.cart.load().subscribe();
    }
  }

  placeOrder() {
    if (!this.shippingAddress.trim()) { this.error.set('Ingresa la dirección de envío.'); return; }
    this.submitting.set(true);
    this.error.set('');
    this.orders.create(this.shippingAddress, this.selectedMethod).subscribe({
      next: order => {
        this.cart.reset();
        const paymentUrl = (order as any).payment?.paymentUrl;
        if (paymentUrl) {
          window.location.href = paymentUrl;
        } else {
          window.location.href = '/payment/result?status=PENDING';
        }
      },
      error: err => {
        this.error.set(err.error?.message ?? 'Error al crear el pedido. Intenta de nuevo.');
        this.submitting.set(false);
      }
    });
  }
}
