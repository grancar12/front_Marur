import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Category } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly API = 'http://localhost:8081/api';
  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Category[]>(`${this.API}/categories`);
  }

  create(data: Partial<Category>) {
    return this.http.post<Category>(`${this.API}/admin/categories`, data);
  }

  update(id: number, data: Partial<Category>) {
    return this.http.put<Category>(`${this.API}/admin/categories/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete(`${this.API}/admin/categories/${id}`);
  }
}
