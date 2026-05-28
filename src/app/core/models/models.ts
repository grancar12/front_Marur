export interface User {
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  token: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
  createdAt?: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  isFeatured: boolean;
  active: boolean;
  categoryId: number;
  categoryName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductPage {
  content: Product[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productImage: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total: number;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: number;
  status: string;
  total: number;
  shippingAddress: string;
  createdAt: string;
  items?: OrderItem[];
  payment?: Payment;
}

export interface Payment {
  id: number;
  gateway: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string;
  paymentUrl?: string;
  createdAt?: string;
}

export interface FavoriteToggleResponse {
  favorited: boolean;
}

export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}
