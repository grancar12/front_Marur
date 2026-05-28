import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Product, FavoriteToggleResponse } from '../models/models';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private readonly API = 'http://localhost:8081/api/favorites';
  private _favorites = signal<Product[]>([]);
  readonly favorites = this._favorites.asReadonly();

  constructor(private http: HttpClient) {}

  load() {
    return this.http.get<Product[]>(this.API).pipe(tap(f => this._favorites.set(f)));
  }

  toggle(productId: number, product: Product) {
    return this.http.post<FavoriteToggleResponse>(`${this.API}/${productId}/toggle`, {}).pipe(
      tap(res => {
        if (res.favorited) {
          this._favorites.update(favs => {
            const exists = favs.some(f => f.id === productId);
            return exists ? favs : [...favs, product];
          });
        } else {
          this._favorites.update(favs => favs.filter(f => f.id !== productId));
        }
      })
    );
  }

  isFavorite(productId: number): boolean {
    return this._favorites().some(f => f.id === productId);
  }

  reset() {
    this._favorites.set([]);
  }
}