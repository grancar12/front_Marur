import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Order } from '../models/models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly API = 'http://localhost:8081/api/orders';
  constructor(private http: HttpClient) {}

  create(shippingAddress: string, paymentMethod: string) {
    return this.http.post<Order>(this.API, { shippingAddress, paymentMethod });
  }

  getAll() {
    return this.http.get<Order[]>(this.API);
  }
}
