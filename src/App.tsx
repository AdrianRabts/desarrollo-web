import { useStore } from './store/useStore';
import { useDebounce } from './utils/helpers';
import { Format } from './utils/validators';
import Navbar        from './components/Navbar';
import Hero          from './components/Hero';
import ProductCard   from './components/ProductCard';
import CartDrawer    from './components/CartDrawer';
import ProductDetail from './components/ProductDetail';
import LoginModal    from './components/LoginModal';
import CheckoutModal from './components/CheckoutModal';
import Toast         from './components/Toast';
import './styles/global.css';

// ── Wishlist Drawer ────────────────────────────────────────────
function WishDrawer() {
  const wishlist   = useStore(s => s.wishlist);
  const addToCart  = useStore(s => s.addToCart);
  const toggleWish = useStore(s => s.toggleWish);
  const closeModal = useStore(s => s.closeModal);
  const addToast   = useStore(s => s.addToast);

  return (
    <div
      className="modal-overlay"
      style={{ alignItems: 'stretch', padding: 0, justifyContent: 'flex-end' }}
      onClick={closeModal}
    >
      <div className="modal-drawer" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>♡ Lista de deseos ({wishlist.length})</h2>
          <button className="modal-close" onClick={closeModal} aria-label="Cerrar">&times;</button>
        </div>
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {!wishlist.length ? (
            <div className="text-center" style={{ padding: '40px 0' }}>
              <p style={{ fontSize: 40, marginBottom: 8 }}>♡</p>
              <p className="text-muted">Tu lista de deseos está vacía</p>
            </div>
          ) : (
            wishlist.map(p => (
              <div key={p.id} style={{ display: 'flex', gap: 10, padding: 10, border: '1px solid var(--border)', borderRadius: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 30 }}>{p.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                  <p style={{ fontSize: 13, fontWeight: 700 }}>{Format.price(p.price)}</p>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={p.stock === 0}
                    onClick={() => { addToCart(p); addToast(`${p.name} al carrito`, 'success'); }}
                  >+ Agregar</button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => { toggleWish(p); addToast('Eliminado', 'info'); }}
                    style={{ color: 'var(--danger)' }}
                  >×</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── Catálogo / Grid ────────────────────────────────────────────
function ProductGrid() {
  const getFiltered  = useStore(s => s.getFiltered);
  const filters      = useStore(s => s.filters);
  const setFilter    = useStore(s => s.setFilter);
  const resetFilter  = useStore(s => s.resetFilter);

  const products = getFiltered();
  const dQuery   = useDebounce(filters.query, 10); // ya debounced en navbar
  void dQuery;

  return (
    <section id="catalogo" style={{ padding: '0 16px 48px' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', flexWrap: 'wrap',
        gap: 10, padding: '12px 0', borderBottom: '1px solid var(--border)', marginBottom: 16,
      }}>
        <p style={{ fontSize: 13, color: 'var(--text-2)' }}>
          <strong>{products.length}</strong> resultado{products.length !== 1 ? 's' : ''}
          {filters.query && <> para "<em>{filters.query}</em>"</>}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginLeft: 'auto', alignItems: 'center' }}>
          {/* Solo en stock */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={filters.onlyInStock}
              onChange={e => setFilter({ onlyInStock: e.target.checked })}
              style={{ accentColor: 'var(--brand)' }}
            />
            Solo en stock
          </label>

          {/* Precio */}
          <select
            className="select"
            value={`${filters.minPrice}-${filters.maxPrice}`}
            onChange={e => {
              const [min, max] = e.target.value.split('-').map(Number);
              setFilter({ minPrice: min, maxPrice: max });
            }}
          >
            <option value="0-999">Cualquier precio</option>
            <option value="0-20">Hasta $20</option>
            <option value="20-50">$20 – $50</option>
            <option value="50-100">$50 – $100</option>
            <option value="100-999">Más de $100</option>
          </select>

          {/* Ordenar */}
          <select
            className="select"
            value={filters.sort}
            onChange={e => setFilter({ sort: e.target.value as typeof filters.sort })}
          >
            <option value="default">Relevancia</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
            <option value="rating">Mejor valorados</option>
            <option value="name">Nombre A–Z</option>
          </select>

          {/* Reset */}
          <button className="btn btn-ghost btn-sm" onClick={resetFilter}>
            ↺ Limpiar
          </button>
        </div>
      </div>

      {/* Grid */}
      {!products.length ? (
        <div className="text-center" style={{ padding: '64px 0' }}>
          <p style={{ fontSize: 48, marginBottom: 12 }}>🔍</p>
          <p style={{ fontSize: 16, fontWeight: 600 }}>Sin resultados</p>
          <p className="text-muted" style={{ marginBottom: 16 }}>
            Prueba con otros filtros o busca algo diferente.
          </p>
          <button className="btn btn-primary" onClick={resetFilter}>Ver todos</button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 14,
        }}>
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </section>
  );
}

// ── Footer ─────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{
      background: 'var(--accent)', color: '#ccc',
      padding: '24px', textAlign: 'center',
      fontSize: 12, marginTop: 'auto',
    }}>
      <p style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
        ShopEC &copy; {new Date().getFullYear()}
      </p>
      <p>Arquitectura por Capas · React + TypeScript + Zustand · Taller UNIR Ecuador</p>
      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap' }}>
        {['Términos', 'Privacidad', 'Contacto', 'Ayuda'].map(l => (
          <span key={l} style={{ color: 'var(--brand)', cursor: 'pointer', fontSize: 12 }}>{l}</span>
        ))}
      </div>
    </footer>
  );
}

// ── App raíz ───────────────────────────────────────────────────
export default function App() {
  const modal = useStore(s => s.modal);

  return (
    <>
      <Navbar />
      <Hero />
      <ProductGrid />
      <Footer />

      {/* Modales controlados por el store */}
      {modal === 'cart'     && <CartDrawer />}
      {modal === 'wish'     && <WishDrawer />}
      {modal === 'login'    && <LoginModal />}
      {modal === 'checkout' && <CheckoutModal />}
      {modal === 'detail'   && <ProductDetail />}

      {/* Toasts globales */}
      <Toast />
    </>
  );
}
