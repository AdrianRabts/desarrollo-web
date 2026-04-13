import { useStore } from '../store/useStore';
import { PRODUCTS } from '../data/products';
import { Format } from '../utils/validators';
import { useLockScroll, useEscapeKey, discountPct } from '../utils/helpers';

export default function ProductDetail() {
  const id         = useStore(s => s.detailProductId);
  const closeModal = useStore(s => s.closeModal);
  const addToCart  = useStore(s => s.addToCart);
  const toggleWish = useStore(s => s.toggleWish);
  const isWished   = useStore(s => s.isWished(id ?? -1));
  const addToast   = useStore(s => s.addToast);

  useLockScroll(true);
  useEscapeKey(closeModal);

  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return null;

  const inStock = p.stock > 0;
  const isLow   = inStock && p.stock <= 4;

  const handleAdd = () => {
    if (!inStock) return;
    addToCart(p);
    addToast(`${p.name} agregado al carrito`, 'success');
    closeModal();
  };

  const handleWish = () => {
    toggleWish(p);
    addToast(isWished ? 'Eliminado de lista' : '¡Guardado en lista de deseos! ♥', isWished ? 'info' : 'success');
  };

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-box modal-box-lg" onClick={e => e.stopPropagation()} style={{ padding: 0 }}>
        <button className="modal-close" onClick={closeModal} aria-label="Cerrar"
          style={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}>
          &times;
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {/* Imagen */}
          <div style={{
            width: '100%', maxWidth: 220,
            background: 'var(--surface-2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 90, padding: '32px',
            borderRight: '1px solid var(--border)',
            borderRadius: '8px 0 0 8px',
          }}>
            {p.icon}
          </div>

          {/* Info */}
          <div style={{ flex: 1, padding: '24px', minWidth: 260 }}>
            <p style={{ fontSize: 11, color: 'var(--info)', fontWeight: 600, marginBottom: 6 }}>
              Vendido por {p.seller}
            </p>

            {p.badge && (
              <span style={{
                background: p.badge === 'sale' ? '#CC0C39' : p.badge === 'new' ? '#067D62' : 'var(--brand)',
                color: p.badge === 'hot' ? '#131921' : '#fff',
                fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 4,
                display: 'inline-block', marginBottom: 8,
              }}>
                {p.badge.toUpperCase()}
                {p.badge === 'sale' && p.oldPrice ? ` –${discountPct(p.price, p.oldPrice)}%` : ''}
              </span>
            )}

            <h2 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3, marginBottom: 10 }}>
              {p.name}
            </h2>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ color: 'var(--brand-dark)', fontSize: 15 }}>
                {'★'.repeat(Math.round(p.rating))}{'☆'.repeat(5 - Math.round(p.rating))}
              </span>
              <span style={{ color: 'var(--info)', fontSize: 13 }}>
                {p.rating} · {Format.number(p.reviews)} reseñas
              </span>
            </div>

            <hr className="divider" />

            {/* Precio */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 26, fontWeight: 800 }}>{Format.price(p.price)}</span>
                {p.oldPrice && (
                  <span style={{ fontSize: 14, color: 'var(--text-3)', textDecoration: 'line-through' }}>
                    {Format.price(p.oldPrice)}
                  </span>
                )}
              </div>
              <p style={{ fontSize: 13, color: 'var(--success)', fontWeight: 500 }}>
                {p.price >= 30 ? '✓ Envío GRATIS' : `Envío: ${Format.price(3.99)}`}
              </p>
            </div>

            {/* Stock */}
            <p style={{
              fontSize: 14, fontWeight: 600, marginBottom: 14,
              color: inStock ? (isLow ? 'var(--danger)' : 'var(--success)') : 'var(--text-3)',
            }}>
              {inStock ? (isLow ? `¡Solo quedan ${p.stock} unidades!` : 'En stock') : 'Sin stock'}
            </p>

            {/* Descripción */}
            <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 14 }}>
              {p.desc}
            </p>

            {/* Features */}
            <ul style={{ paddingLeft: 18, marginBottom: 20 }}>
              {p.features.map((f, i) => (
                <li key={i} style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 4 }}>
                  {f}
                </li>
              ))}
            </ul>

            {/* Acciones */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAdd}
                disabled={!inStock}
                style={{ flex: '1 1 160px' }}
              >
                {inStock ? '+ Agregar al carrito' : 'Sin stock'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleWish}
                style={{ flex: '1 1 120px' }}
              >
                {isWished ? '♥ En lista' : '♡ Guardar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
