import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Product, ProductPage } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly API = 'http://localhost:8081/api';

  constructor(private http: HttpClient) {}

  getProducts(params?: { categoryId?: number; search?: string; page?: number; size?: number }) {
    let httpParams = new HttpParams();
    if (params?.categoryId) httpParams = httpParams.set('categoryId', params.categoryId);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.page !== undefined) httpParams = httpParams.set('page', params.page);
    if (params?.size !== undefined) httpParams = httpParams.set('size', params.size ?? 20);
    return this.http.get<ProductPage>(`${this.API}/products`, { params: httpParams });
  }

  getFeatured() {
    return this.http.get<Product>(`${this.API}/products/featured`);
  }

  getById(id: number) {
    return this.http.get<Product>(`${this.API}/products/${id}`);
  }

  create(data: Partial<Product>) {
    return this.http.post<Product>(`${this.API}/admin/products`, data);
  }

  update(id: number, data: Partial<Product>) {
    return this.http.put<Product>(`${this.API}/admin/products/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete(`${this.API}/admin/products/${id}`);
  }
}
