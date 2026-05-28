import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-result',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="result-page">
      <div class="result-card">
        @if (status() === 'APPROVED') {
          <div class="result-icon success">✓</div>
          <h1 class="result-title">¡Pago Exitoso!</h1>
          <p class="result-sub">Tu pedido fue confirmado y está siendo procesado.</p>
        } @else if (status() === 'DECLINED') {
          <div class="result-icon error">✕</div>
          <h1 class="result-title">Pago Rechazado</h1>
          <p class="result-sub">No se pudo procesar tu pago. Intenta con otro método.</p>
        } @else if (status() === 'VOIDED') {
          <div class="result-icon warn">!</div>
          <h1 class="result-title">Pago Cancelado</h1>
          <p class="result-sub">La transacción fue cancelada.</p>
        } @else {
          <div class="result-icon warn">⏱</div>
          <h1 class="result-title">Pago Pendiente</h1>
          <p class="result-sub">Tu pedido fue creado. El pago está siendo verificado por Wompi.</p>
        }

        @if (transactionId()) {
          <p class="result-tx">Transacción: <strong>{{ transactionId() }}</strong></p>
        }

        <div class="result-actions">
          <a routerLink="/orders" class="btn-primary">Ver mis Pedidos</a>
          <a routerLink="/catalog" class="btn-ghost">Seguir Comprando</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; background: #e8e8e0; min-height: calc(100vh - 64px); }
    .result-page { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 64px); padding: 40px 24px; }
    .result-card { background: #fff; border-radius: 24px; padding: 56px 48px; max-width: 480px; width: 100%; text-align: center; box-shadow: 0 4px 32px rgba(0,0,0,0.08); }
    .result-icon { width: 80px; height: 80px; border-radius: 50%; font-size: 36px; font-weight: 900; display: flex; align-items: center; justify-content: center; margin: 0 auto 28px; }
    .result-icon.success { background: rgba(46,207,171,0.12); color: #2ecfab; }
    .result-icon.error { background: rgba(220,50,50,0.1); color: #dc3232; }
    .result-icon.warn { background: rgba(255,180,0,0.12); color: #f0a000; }
    .result-title { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0 0 12px; }
    .result-sub { color: #777; font-size: 15px; line-height: 1.6; margin: 0 0 20px; }
    .result-tx { font-size: 12px; color: #aaa; margin: 0 0 32px; }
    .result-actions { display: flex; flex-direction: column; gap: 12px; }
    .btn-primary { display: block; background: #2ecfab; color: #1a1a1a; padding: 14px; border-radius: 24px; text-decoration: none; font-weight: 700; font-size: 15px; transition: opacity 0.2s; }
    .btn-primary:hover { opacity: 0.85; }
    .btn-ghost { display: block; color: #555; padding: 14px; border-radius: 24px; text-decoration: none; font-weight: 600; font-size: 14px; border: 1px solid #ddd; transition: border-color 0.2s; }
    .btn-ghost:hover { border-color: #2ecfab; color: #2ecfab; }
  `]
})
export class PaymentResultComponent implements OnInit {
  private route = inject(ActivatedRoute);
  status = signal<string>('PENDING');
  transactionId = signal<string | null>(null);

  ngOnInit() {
    const params = this.route.snapshot.queryParamMap;
    this.status.set(params.get('status') ?? params.get('transaction_status') ?? 'PENDING');
    this.transactionId.set(params.get('id') ?? params.get('transaction_id') ?? null);
  }
}
