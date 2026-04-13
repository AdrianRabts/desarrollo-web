/**
 * CAPA 2 — SERVICE + STATE LAYER
 * Zustand store: estado global + lógica de negocio
 * Una sola fuente de verdad para toda la app.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  CartItem, User, Product, AppFilters,
  ToastItem, ToastType, CheckoutData, AuthResult,
} from '../types';
import { PRODUCTS } from '../data/products';
import { Validators, Format } from '../utils/validators';
import { uid } from '../utils/helpers';

// ─── Tipos del store ──────────────────────────────────────────

interface StoreState {
  // Estado
  cart:      CartItem[];
  wishlist:  Product[];
  user:      User | null;
  filters:   AppFilters;
  toasts:    ToastItem[];

  // Modales abiertos
  modal: 'cart' | 'login' | 'checkout' | 'detail' | 'wish' | null;
  detailProductId: number | null;

  // ── Cart actions ──────────────────────────────────────────
  addToCart:    (product: Product) => void;
  removeFromCart:(id: number) => void;
  changeQty:    (id: number, delta: number) => void;
  clearCart:    () => void;

  // ── Wishlist actions ──────────────────────────────────────
  toggleWish:   (product: Product) => void;
  isWished:     (id: number) => boolean;

  // ── Auth actions ──────────────────────────────────────────
  login:    (email: string, password: string) => AuthResult;
  register: (name: string, email: string, password: string) => AuthResult;
  logout:   () => void;

  // ── Filter actions ────────────────────────────────────────
  setFilter:  (patch: Partial<AppFilters>) => void;
  resetFilter:() => void;
  getFiltered:() => Product[];

  // ── Modal actions ─────────────────────────────────────────
  openModal:  (modal: StoreState['modal'], productId?: number) => void;
  closeModal: () => void;

  // ── Toast actions ─────────────────────────────────────────
  addToast:    (message: string, type?: ToastType) => void;
  removeToast: (id: number) => void;

  // ── Checkout ──────────────────────────────────────────────
  processOrder: (data: CheckoutData) => Promise<{ ok: boolean; error?: string }>;

  // ── Selectors ─────────────────────────────────────────────
  cartCount:    () => number;
  cartSubtotal: () => number;
  cartShipping: () => number;
  cartTotal:    () => number;
}

// ─── Usuario de demostración ──────────────────────────────────
const DEMO_USER = { email: 'admin@shopec.com', password: 'Admin1234', name: 'Admin', role: 'admin' as const };

// ─── Filtros iniciales ────────────────────────────────────────
const DEFAULT_FILTERS: AppFilters = {
  category: 'all', query: '', sort: 'default',
  minPrice: 0, maxPrice: 999, onlyInStock: false,
};

// ─── Store ────────────────────────────────────────────────────

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({

      // Estado inicial
      cart:            [],
      wishlist:        [],
      user:            null,
      filters:         DEFAULT_FILTERS,
      toasts:          [],
      modal:           null,
      detailProductId: null,

      // ── Cart ────────────────────────────────────────────────

      addToCart(product) {
        set(s => {
          const existing = s.cart.find(i => i.id === product.id);
          const cart = existing
            ? s.cart.map(i => i.id === product.id
                ? { ...i, qty: Math.min(i.qty + 1, product.stock) }
                : i)
            : [...s.cart, { ...product, qty: 1 }];
          return { cart };
        });
      },

      removeFromCart(id) {
        set(s => ({ cart: s.cart.filter(i => i.id !== id) }));
      },

      changeQty(id, delta) {
        const item    = get().cart.find(i => i.id === id);
        const product = PRODUCTS.find(p => p.id === id);
        if (!item || !product) return;
        const newQty = Math.min(Math.max(item.qty + delta, 0), product.stock);
        if (newQty === 0) { get().removeFromCart(id); return; }
        set(s => ({
          cart: s.cart.map(i => i.id === id ? { ...i, qty: newQty } : i),
        }));
      },

      clearCart() { set({ cart: [] }); },

      // ── Wishlist ────────────────────────────────────────────

      toggleWish(product) {
        set(s => {
          const exists = s.wishlist.some(p => p.id === product.id);
          return {
            wishlist: exists
              ? s.wishlist.filter(p => p.id !== product.id)
              : [...s.wishlist, product],
          };
        });
      },

      isWished(id) { return get().wishlist.some(p => p.id === id); },

      // ── Auth ────────────────────────────────────────────────

      login(email, password) {
        if (!Validators.email(email))
          return { ok: false, error: 'Email inválido.' };
        if (!Validators.minLength(password, 8))
          return { ok: false, error: 'Contraseña muy corta.' };
        if (email !== DEMO_USER.email || password !== DEMO_USER.password)
          return { ok: false, error: 'Credenciales incorrectas.' };

        set({ user: { email, name: DEMO_USER.name, role: DEMO_USER.role } });
        return { ok: true };
      },

      register(name, email, password) {
        if (!Validators.minLength(name, 3))
          return { ok: false, error: 'Nombre muy corto (mínimo 3 caracteres).' };
        if (!Validators.email(email))
          return { ok: false, error: 'Email inválido.' };
        const passCheck = Validators.password(password);
        if (!passCheck.ok) return { ok: false, error: passCheck.error };

        set({ user: { name, email, role: 'customer' } });
        return { ok: true };
      },

      logout() { set({ user: null }); },

      // ── Filters ────────────────────────────────────────────

      setFilter(patch) {
        set(s => ({ filters: { ...s.filters, ...patch } }));
      },

      resetFilter() { set({ filters: DEFAULT_FILTERS }); },

      getFiltered() {
        const { filters } = get();
        const q = filters.query.toLowerCase().trim();
        return PRODUCTS
          .filter(p => {
            if (filters.category !== 'all' && p.category !== filters.category) return false;
            if (filters.onlyInStock && p.stock === 0) return false;
            if (p.price < filters.minPrice || p.price > filters.maxPrice) return false;
            if (q && !p.name.toLowerCase().includes(q) && !p.desc.toLowerCase().includes(q)) return false;
            return true;
          })
          .sort((a, b) => {
            if (filters.sort === 'price-asc')  return a.price - b.price;
            if (filters.sort === 'price-desc') return b.price - a.price;
            if (filters.sort === 'rating')     return b.rating - a.rating;
            if (filters.sort === 'name')       return a.name.localeCompare(b.name);
            return 0;
          });
      },

      // ── Modales ─────────────────────────────────────────────

      openModal(modal, productId) {
        set({ modal, detailProductId: productId ?? null });
      },

      closeModal() { set({ modal: null, detailProductId: null }); },

      // ── Toasts ──────────────────────────────────────────────

      addToast(message, type = 'info') {
        const id = uid();
        set(s => ({ toasts: [...s.toasts, { id, message, type }] }));
        setTimeout(() => get().removeToast(id), 3200);
      },

      removeToast(id) {
        set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
      },

      // ── Checkout ────────────────────────────────────────────

      async processOrder(data) {
        // Validaciones finales de seguridad
        if (!Validators.minLength(data.name, 3))    return { ok: false, error: 'Nombre muy corto.' };
        if (!Validators.email(data.email))           return { ok: false, error: 'Email inválido.' };
        if (!Validators.minLength(data.address, 8)) return { ok: false, error: 'Dirección inválida.' };
        if (!Validators.minLength(data.city, 2))    return { ok: false, error: 'Ciudad inválida.' };
        if (data.payMethod === 'card') {
          if (!Validators.cardNumber(data.card))  return { ok: false, error: 'Número de tarjeta inválido.' };
          if (!Validators.expiry(data.expiry))    return { ok: false, error: 'Tarjeta vencida o fecha inválida.' };
          if (!Validators.cvv(data.cvv))          return { ok: false, error: 'CVV inválido.' };
        }

        // Simula llamada al backend (fetch POST /api/orders + JWT)
        await new Promise(r => setTimeout(r, 1600));
        get().clearCart();
        return { ok: true };
      },

      // ── Selectors ───────────────────────────────────────────

      cartCount:    () => get().cart.reduce((a, i) => a + i.qty, 0),
      cartSubtotal: () => get().cart.reduce((a, i) => a + i.price * i.qty, 0),
      cartShipping: () => get().cartSubtotal() >= 30 ? 0 : 3.99,
      cartTotal:    () => get().cartSubtotal() + get().cartShipping(),
    }),

    {
      name:    'shopec-store-v2',
      storage: createJSONStorage(() => localStorage),
      // Solo persistimos carrito, wishlist y usuario (no modales ni toasts)
      partialize: s => ({ cart: s.cart, wishlist: s.wishlist, user: s.user }),
    }
  )
);

// ─── Selector helpers ─────────────────────────────────────────
export const useCart     = () => useStore(s => s.cart);
export const useUser     = () => useStore(s => s.user);
export const useFilters  = () => useStore(s => s.filters);
export const useToasts   = () => useStore(s => s.toasts);
export const useWishlist = () => useStore(s => s.wishlist);
