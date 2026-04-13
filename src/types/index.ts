// ============================================================
//  CAPA 1 — DATA TYPES
// ============================================================

export type Category   = 'ropa' | 'tech' | 'hogar' | 'deporte' | 'libros';
export type SortOption = 'default' | 'price-asc' | 'price-desc' | 'rating' | 'name';
export type PayMethod  = 'card' | 'paypal' | 'transfer';
export type ToastType  = 'success' | 'error' | 'warning' | 'info';

export interface Product {
  id:          number;
  name:        string;
  category:    Category;
  price:       number;
  oldPrice:    number | null;
  stock:       number;
  rating:      number;
  reviews:     number;
  icon:        string;
  badge:       'sale' | 'new' | 'hot' | null;
  desc:        string;
  features:    string[];
  seller:      string;
}

// ============================================================
//  CAPA 2 — SERVICE TYPES
// ============================================================

export interface CartItem extends Product {
  qty: number;
}

export interface User {
  name:   string;
  email:  string;
  token?: string;
  role:   'admin' | 'customer';
}

export interface AuthResult {
  ok:     boolean;
  error?: string;
}

export interface ValidationResult {
  ok:     boolean;
  error?: string;
  field?: string;
}

export interface CheckoutData {
  name:      string;
  email:     string;
  address:   string;
  city:      string;
  payMethod: PayMethod;
  card:      string;
  expiry:    string;
  cvv:       string;
}

// ============================================================
//  CAPA 3 — UI / STATE TYPES
// ============================================================

export interface AppFilters {
  category:    'all' | Category;
  query:       string;
  sort:        SortOption;
  minPrice:    number;
  maxPrice:    number;
  onlyInStock: boolean;
}

export interface ToastItem {
  id:      number;
  message: string;
  type:    ToastType;
}

// ============================================================
//  API SHAPES (para cuando conectes el backend)
// ============================================================

export interface LoginPayload  { email: string; password: string; }
export interface RegisterPayload { name: string; email: string; password: string; }
export interface LoginResponse { token: string; user: User; }

export interface OrderPayload {
  items: { productId: number; qty: number; unitPrice: number; }[];
  total:   number;
  address: string;
}

export interface OrderResponse {
  id:        string;
  status:    'pending' | 'paid' | 'shipped' | 'delivered';
  total:     number;
  createdAt: string;
}
