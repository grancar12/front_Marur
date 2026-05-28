import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Cart } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly API = 'http://localhost:8081/api/cart';
  private _cart = signal<Cart | null>(null);
  readonly cart = this._cart.asReadonly();
  readonly itemCount = () => this._cart()?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  constructor(private http: HttpClient) {}

  load() {
    return this.http.get<Cart>(this.API).pipe(tap(c => this._cart.set(c)));
  }

  addItem(productId: number, quantity: number) {
    return this.http.post<Cart>(this.API, { productId, quantity }).pipe(tap(c => this._cart.set(c)));
  }

  updateItem(itemId: number, quantity: number) {
    return this.http.patch<Cart>(`${this.API}/items/${itemId}`, { quantity }).pipe(tap(c => this._cart.set(c)));
  }

  removeItem(itemId: number) {
    return this.http.delete<Cart>(`${this.API}/items/${itemId}`).pipe(tap(c => this._cart.set(c)));
  }

  clear() {
    return this.http.delete(this.API).pipe(tap(() => this._cart.set(null)));
  }

  reset() {
    this._cart.set(null);
  }
}
