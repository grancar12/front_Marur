import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <section class="hero">
      <div class="hero-content">
        <p class="hero-eyebrow">Marur</p>
        <h1 class="hero-title">Soluciones en<br><span class="highlight">Abrazaderas</span></h1>
        <p class="hero-sub">Calidad industrial para cada necesidad. MARUR distribuye las mejores abrazaderas del mercado Huilense con garantía y respaldo técnico.</p>
        <div class="hero-actions">
          <a routerLink="/catalog" class="btn-primary">Ver Catálogo</a>
          <a href="#about" class="btn-ghost">Sobre Nosotros</a>
        </div>
      </div>
      <div class="hero-decoration">
        <div class="hex-grid">
          @for (i of hexItems; track i) {
            <div class="hex" [style.animation-delay]="(i * 0.15) + 's'">⚙</div>
          }
        </div>
      </div>
    </section>

    @if (featured()) {
      <section class="featured-section">
        <div class="section-wrap">
          <div class="section-label">⭐ Producto Destacado</div>
          <div class="featured-card">
            <div class="featured-img">
              @if (featured()!.imageUrl) {
                <img [src]="featured()!.imageUrl" [alt]="featured()!.name" />
              } @else {
                <div class="featured-placeholder"></div>
              }
            </div>
            <div class="featured-info">
              <p class="featured-cat">{{ featured()!.categoryName ?? 'Abrazaderas' }}</p>
              <h2 class="featured-name">{{ featured()!.name }}</h2>
              <p class="featured-desc">{{ featured()!.description }}</p>
              <div class="featured-footer">
                <span class="featured-price">$ {{ featured()!.price | number:'1.0-0' }}</span>
                <a routerLink="/catalog" class="btn-primary">Ver en Catálogo</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    }

    <section class="about-section" id="about">
      <div class="section-wrap">
        <div class="about-grid">
          <div class="about-text">
            <div class="section-label">¿Quiénes Somos?</div>
            <h2 class="about-title">MARUR, tu aliado industrial en el Huila</h2>
            <p>Somos una empresa ferretera con sede en el Huila, Colombia, especializada en la distribución de abrazaderas industriales y domésticas de alta calidad.</p>
            <p>Contamos con stock permanente, asesoría técnica y despacho rápido a todo el departamento.</p>
          </div>
          <div class="features-grid">
            @for (f of features; track f.icon) {
              <div class="feature-card">
                <span class="feature-icon">{{ f.icon }}</span>
                <h4>{{ f.title }}</h4>
                <p>{{ f.desc }}</p>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <section class="cta-section">
      <div class="section-wrap cta-inner">
        <h2>¿Listo para hacer tu pedido?</h2>
        <p>Explora nuestro catálogo completo y elige el producto que necesitas.</p>
        <a routerLink="/catalog" class="btn-primary large">Ir al Catálogo →</a>
      </div>
    </section>

    <footer class="footer">
      <div class="section-wrap footer-inner">
        <span class="brand">⚙ MARUR</span>
        <p>Ferretería · Huila, Colombia · 2025</p>
      </div>
    </footer>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; }

    .hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 520px;
      padding: 64px 64px;
      background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
      overflow: hidden;
      gap: 40px;
    }
    .hero-content { flex: 1; max-width: 540px; }
    .hero-eyebrow {
      color: #2ecfab;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      margin: 0 0 16px;
    }
    .hero-title {
      color: #fff;
      font-size: clamp(36px, 5vw, 58px);
      font-weight: 900;
      line-height: 1.1;
      margin: 0 0 20px;
    }
    .highlight { color: #2ecfab; }
    .hero-sub {
      color: #aaa;
      font-size: 15px;
      line-height: 1.7;
      margin: 0 0 36px;
    }
    .hero-actions { display: flex; gap: 16px; flex-wrap: wrap; }
    .btn-primary {
      background: #2ecfab;
      color: #1a1a1a;
      padding: 12px 28px;
      border-radius: 24px;
      text-decoration: none;
      font-weight: 700;
      font-size: 14px;
      transition: opacity 0.2s, transform 0.2s;
      display: inline-block;
    }
    .btn-primary:hover { opacity: 0.85; transform: translateY(-1px); }
    .btn-primary.large { padding: 14px 36px; font-size: 16px; }
    .btn-ghost {
      color: #fff;
      padding: 12px 28px;
      border-radius: 24px;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
      border: 1px solid rgba(255,255,255,0.2);
      transition: border-color 0.2s;
    }
    .btn-ghost:hover { border-color: #2ecfab; color: #2ecfab; }
    .hero-decoration { flex-shrink: 0; }
    .hex-grid {
      display: grid;
      grid-template-columns: repeat(4, 52px);
      gap: 8px;
    }
    .hex {
      width: 52px; height: 52px;
      background: rgba(46,207,171,0.08);
      border: 1px solid rgba(46,207,171,0.2);
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 24px; color: rgba(46,207,171,0.5);
      animation: pulse 3s ease-in-out infinite alternate;
    }
    @keyframes pulse {
      from { opacity: 0.3; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1.05); }
    }

    .section-wrap { max-width: 1100px; margin: 0 auto; padding: 0 32px; }
    .section-label {
      display: inline-block;
      background: rgba(46,207,171,0.12);
      color: #2ecfab;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 6px 14px;
      border-radius: 20px;
      margin-bottom: 24px;
    }

    .featured-section { padding: 64px 0; background: #e8e8e0; }
    .featured-card {
      display: flex;
      background: #fff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 4px 32px rgba(0,0,0,0.08);
      gap: 0;
    }
    .featured-img {
      width: 360px; min-height: 280px; flex-shrink: 0;
      background: #f0f0ea;
      display: flex; align-items: center; justify-content: center;
    }
    .featured-img img { width: 100%; height: 100%; object-fit: cover; }
    .featured-placeholder { font-size: 80px; color: #ccc; }
    .featured-info { padding: 40px; flex: 1; display: flex; flex-direction: column; justify-content: center; }
    .featured-cat { color: #2ecfab; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin: 0 0 8px; }
    .featured-name { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0 0 12px; }
    .featured-desc { color: #666; font-size: 14px; line-height: 1.7; margin: 0 0 28px; }
    .featured-footer { display: flex; align-items: center; gap: 24px; }
    .featured-price { font-size: 24px; font-weight: 900; color: #1a1a1a; }

    .about-section { padding: 64px 0; background: #fff; }
    .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: start; }
    .about-title { font-size: 26px; font-weight: 800; color: #1a1a1a; margin: 0 0 16px; }
    .about-text p { color: #555; font-size: 14px; line-height: 1.8; margin: 0 0 12px; }
    .features-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .feature-card {
      background: #f8f8f4;
      border-radius: 14px;
      padding: 20px;
    }
    .feature-icon { font-size: 28px; display: block; margin-bottom: 10px; }
    .feature-card h4 { font-size: 14px; font-weight: 700; color: #1a1a1a; margin: 0 0 6px; }
    .feature-card p { font-size: 12px; color: #777; margin: 0; line-height: 1.5; }

    .cta-section { padding: 72px 0; background: linear-gradient(135deg, #1a1a1a 0%, #222 100%); }
    .cta-inner { text-align: center; }
    .cta-inner h2 { color: #fff; font-size: 28px; font-weight: 800; margin: 0 0 12px; }
    .cta-inner p { color: #888; font-size: 15px; margin: 0 0 28px; }

    .footer { background: #111; padding: 24px 0; }
    .footer-inner { display: flex; align-items: center; justify-content: space-between; }
    .footer .brand { color: #2ecfab; font-weight: 800; font-size: 18px; }
    .footer p { color: #555; font-size: 13px; margin: 0; }

    @media (max-width: 900px) {
      .hero { padding: 40px 24px; flex-direction: column; }
      .hex-grid { grid-template-columns: repeat(3, 52px); }
      .featured-card { flex-direction: column; }
      .featured-img { width: 100%; height: 220px; }
      .about-grid { grid-template-columns: 1fr; gap: 32px; }
    }
  `]
})
export class HomeComponent implements OnInit {
  private products = inject(ProductService);
  featured = signal<Product | null>(null);
  hexItems = [0,1,2,3,4,5,6,7,8,9,10,11];
  features = [
    { icon: '🏭', title: 'Stock Industrial', desc: 'Amplio inventario listo para despacho inmediato.' },
    { icon: '✅', title: 'Calidad Garantizada', desc: 'Productos certificados para uso industrial y doméstico.' },
    { icon: '🚚', title: 'Entrega en Huila', desc: 'Despacho rápido a todo el departamento.' },
    { icon: '📞', title: 'Asesoría Técnica', desc: 'Equipo especializado para orientarte en tu compra.' },
  ];

  ngOnInit() {
    this.products.getFeatured().subscribe({ next: p => this.featured.set(p), error: () => {} });
  }
}
