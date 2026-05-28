import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe, DatePipe } from '@angular/common';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [RouterLink, DecimalPipe, DatePipe],
  template: `
    <div class="page-wrap">
      <div class="page-header">
        <h1 class="page-title">Mis Pedidos</h1>
      </div>

      @if (loading()) {
        <div class="loading-state">Cargando pedidos...</div>
      } @else if (orders().length === 0) {
        <div class="empty-state">
          <span class="empty-icon">📦</span>
          <h3>No tienes pedidos aún</h3>
          <p>Realiza tu primer compra en nuestro catálogo</p>
          <a routerLink="/catalog" class="btn-primary">Ver Catálogo</a>
        </div>
      } @else {
        <div class="orders-list">
          @for (order of orders(); track order.id) {
            <div class="order-card">
              <div class="order-header">
                <div class="order-meta">
                  <span class="order-id">#{{ order.id }}</span>
                  <span class="order-date">{{ order.createdAt | date:'dd MMM yyyy, h:mm a' }}</span>
                </div>
                <span class="order-status" [class]="'status-' + order.status.toLowerCase()">
                  {{ statusLabel(order.status) }}
                </span>
              </div>
              <div class="order-address">
                <span class="order-address-label">📍</span>
                {{ order.shippingAddress }}
              </div>
              <div class="order-footer">
                @if (order.items && order.items.length > 0) {
                  <span class="order-items-count">{{ order.items.length }} producto(s)</span>
                }
                <span class="order-total">$ {{ order.total | number:'1.0-0' }}</span>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; background: #e8e8e0; min-height: calc(100vh - 64px); }
    .page-wrap { max-width: 800px; margin: 0 auto; padding: 40px 32px; }
    .page-header { margin-bottom: 32px; }
    .page-title { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0; }
    .loading-state { text-align: center; padding: 60px; color: #999; font-size: 15px; }
    .empty-state { text-align: center; padding: 80px 0; }
    .empty-icon { font-size: 64px; display: block; margin-bottom: 16px; }
    .empty-state h3 { font-size: 20px; color: #333; margin: 0 0 8px; }
    .empty-state p { color: #999; font-size: 14px; margin: 0 0 24px; }
    .btn-primary { background: #2ecfab; color: #1a1a1a; padding: 12px 28px; border-radius: 24px; text-decoration: none; font-weight: 700; font-size: 14px; display: inline-block; }
    .orders-list { display: flex; flex-direction: column; gap: 16px; }
    .order-card { background: #fff; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
    .order-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .order-meta { display: flex; flex-direction: column; gap: 4px; }
    .order-id { font-size: 16px; font-weight: 800; color: #1a1a1a; }
    .order-date { font-size: 12px; color: #aaa; }
    .order-status { font-size: 12px; font-weight: 700; padding: 5px 12px; border-radius: 20px; }
    .status-pending { background: rgba(255,180,0,0.12); color: #c87000; }
    .status-paid { background: rgba(46,207,171,0.12); color: #0a9a7a; }
    .status-processing { background: rgba(46,207,171,0.12); color: #0a9a7a; }
    .status-shipped { background: rgba(80,80,255,0.1); color: #4040cc; }
    .status-delivered { background: rgba(46,207,171,0.15); color: #0a9a7a; }
    .status-cancelled { background: rgba(220,50,50,0.1); color: #c03030; }
    .order-address { font-size: 13px; color: #666; margin-bottom: 16px; display: flex; gap: 6px; align-items: flex-start; }
    .order-address-label { flex-shrink: 0; }
    .order-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 16px; border-top: 1px solid #f0f0ea; }
    .order-items-count { font-size: 13px; color: #999; }
    .order-total { font-size: 18px; font-weight: 800; color: #1a1a1a; }
  `]
})
export class OrdersComponent implements OnInit {
  private orderService: OrderService = inject(OrderService);
  orders = signal<Order[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.orderService.getAll().subscribe({
      next: (o: Order[]) => { this.orders.set(o); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  statusLabel(s: string): string {
    const map: Record<string, string> = {
      PENDING: 'Pendiente', PAID: 'Pagado', PROCESSING: 'Procesando',
      SHIPPED: 'Enviado', DELIVERED: 'Entregado', CANCELLED: 'Cancelado'
    };
    return map[s] ?? s;
  }
}
