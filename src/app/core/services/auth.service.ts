import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { AuthResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API = 'http://localhost:8081/api/auth';
  private _user = signal<AuthResponse | null>(this.loadFromStorage());
  readonly user = this._user.asReadonly();

  constructor(private http: HttpClient, private router: Router) {}

  private loadFromStorage(): AuthResponse | null {
    try {
      const token = localStorage.getItem('marur_token');
      const name = localStorage.getItem('marur_name');
      const email = localStorage.getItem('marur_email');
      const role = localStorage.getItem('marur_role') as 'USER' | 'ADMIN';
      if (token && name && email && role) return { token, name, email, role };
    } catch {}
    return null;
  }

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.API}/login`, { email, password }).pipe(
      tap(res => {
        localStorage.setItem('marur_token', res.token);
        localStorage.setItem('marur_name', res.name);
        localStorage.setItem('marur_email', res.email);
        localStorage.setItem('marur_role', res.role);
        this._user.set(res);
      })
    );
  }

  register(name: string, email: string, password: string) {
    return this.http.post(`${this.API}/register`, { name, email, password });
  }

  logout() {
    localStorage.removeItem('marur_token');
    localStorage.removeItem('marur_name');
    localStorage.removeItem('marur_email');
    localStorage.removeItem('marur_role');
    this._user.set(null);
    this.router.navigate(['/']);
  }

  get token(): string | null {
    return this._user()?.token ?? null;
  }

  get isLoggedIn(): boolean {
    return !!this._user();
  }

  get isAdmin(): boolean {
    return this._user()?.role === 'ADMIN';
  }
}
