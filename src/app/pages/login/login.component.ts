import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { FavoriteService } from '../../core/services/favorite.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <img src="IMG/LOGOMARUR2kk.png" alt="MARUR" class="brand-icon auth-brand" />
        <p class="auth-sub">Ingresa tu correo y contraseña para continuar</p>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }

        <div class="form-group">
          <label>Correo electrónico</label>
          <input type="email" [(ngModel)]="email" placeholder="usuario@correo.com" class="form-input" (keyup.enter)="submit()" />
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input type="password" [(ngModel)]="password" placeholder="••••••••" class="form-input" (keyup.enter)="submit()" />
        </div>

        <button class="submit-btn" (click)="submit()" [disabled]="loading()">
          {{ loading() ? 'Ingresando...' : 'Ingresar' }}
        </button>

        <p class="auth-link">¿No tienes cuenta? <a routerLink="/register">Regístrate</a></p>
      </div>
      <div class="auth-deco">
        <div class="deco-circle c1"></div>
        <div class="deco-circle c2"></div>
        <div class="deco-text">
          <img src="IMG/LOGOMARUR2kk.png" alt="MARUR" class="brand-icon deco-text" />
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Segoe UI', sans-serif; }
    .auth-page {
      display: flex;
      min-height: calc(100vh - 64px);
      background: #e8e8e0;
    }
    .auth-card {
      width: 440px;
      background: #fff;
      padding: 56px 48px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex-shrink: 0;
    }
    .auth-brand {
      color: #2ecfab;
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 2px;
      margin-bottom: 32px;
    }
    .auth-title { font-size: 28px; font-weight: 800; color: #1a1a1a; margin: 0 0 8px; }
    .auth-sub { color: #999; font-size: 14px; margin: 0 0 32px; }
    .alert-error {
      background: #fff0f0;
      border: 1px solid #fcc;
      color: #c33;
      border-radius: 10px;
      padding: 12px 16px;
      font-size: 13px;
      margin-bottom: 20px;
    }
    .form-group { margin-bottom: 20px; }
    .form-group label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      color: #333;
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .form-input {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      font-size: 14px;
      font-family: 'Segoe UI', sans-serif;
      outline: none;
      transition: border-color 0.2s;
      box-sizing: border-box;
    }
    .form-input:focus { border-color: #2ecfab; box-shadow: 0 0 0 3px rgba(46,207,171,0.1); }
    .submit-btn {
      width: 100%;
      background: #2ecfab;
      color: #1a1a1a;
      border: none;
      border-radius: 24px;
      padding: 14px;
      font-size: 15px;
      font-weight: 700;
      font-family: 'Segoe UI', sans-serif;
      cursor: pointer;
      margin-top: 8px;
      transition: opacity 0.2s;
    }
    .submit-btn:hover { opacity: 0.85; }
    .submit-btn:disabled { opacity: 0.5; cursor: default; }
    .auth-link { text-align: center; margin-top: 24px; font-size: 13px; color: #777; }
    .auth-link a { color: #2ecfab; font-weight: 600; text-decoration: none; }
    .auth-deco {
      flex: 1;
      position: relative;
      overflow: hidden;
      background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .deco-circle {
      position: absolute;
      border-radius: 50%;
      background: rgba(46,207,171,0.07);
      border: 1px solid rgba(46,207,171,0.15);
    }
    .c1 { width: 400px; height: 400px; top: -80px; right: -80px; }
    .c2 { width: 280px; height: 280px; bottom: -60px; left: -60px; }
    .deco-text {
      color: rgba(255,255,255,0.08);
      font-size: 40px;
      font-weight: 900;
      letter-spacing: 4px;
      text-transform: uppercase;
      transform: rotate(-20deg);
      user-select: none;
    }
    .brand-icon.deco-text {
      width: 500px;
      height: 500px;
      object-fit: contain;
      opacity: 0.4;
    }
     @media (max-width: 480px) {
      .brand-icon.deco-text {
        width: 300px;
        height: 300px;
      }
      
    }
    @media (max-width: 768px) {
      .auth-page { flex-direction: column; }
      .auth-card { width: 100%; padding: 40px 24px; }
      .auth-deco { display: none; }
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private cart = inject(CartService);
  private favs = inject(FavoriteService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  submit() {
    if (!this.email || !this.password) { this.error.set('Completa todos los campos.'); return; }
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.cart.load().subscribe();
        this.favs.load().subscribe();
        this.router.navigate(['/catalog']);
      },
      error: err => {
        this.error.set(err.error?.message ?? 'Credenciales incorrectas. Intenta de nuevo.');
        this.loading.set(false);
      }
    });
  }
}
