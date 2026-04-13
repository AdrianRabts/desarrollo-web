import type { Product } from '../types';
import { useStore } from '../store/useStore';
import { Format, sanitize } from '../utils/validators';
import { discountPct } from '../utils/helpers';

interface Props { product: Product; }

const BADGE_STYLES: Record<string, React.CSSProperties> = {
  sale: { background: '#CC0C39', color: '#fff' },
  new:  { background: '#067D62', color: '#fff' },
  hot:  { background: '#FF9900', color: '#131921' },
};

export default function ProductCard({ product: p }: Props) {
  const addToCart  = useStore(s => s.addToCart);
  const toggleWish = useStore(s => s.toggleWish);
  const isWished   = useStore(s => s.isWished(p.id));
  const openModal  = useStore(s => s.openModal);
  const addToast   = useStore(s => s.addToast);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(p);
    addToast(`${p.name} agregado al carrito`, 'success');
  };

  const handleWish = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWish(p);
    addToast(isWished ? 'Eliminado de lista de deseos' : '¡Guardado en lista de deseos! ♥', isWished ? 'info' : 'success');
  };

  const inStock = p.stock > 0;
  const isLow   = inStock && p.stock <= 4;

  return (
    <article
      onClick={() => openModal('detail', p.id)}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        cursor: 'pointer',
        transition: 'box-shadow .18s, transform .18s',
        position: 'relative',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,.14)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Badge */}
      {p.badge && (
        <span style={{
          position: 'absolute', top: 10, left: 10, zIndex: 1,
          padding: '2px 8px', borderRadius: 4,
          fontSize: 11, fontWeight: 700,
          ...BADGE_STYLES[p.badge],
        }}>
          {p.badge === 'sale' && p.oldPrice
            ? `-${discountPct(p.price, p.oldPrice)}%`
            : p.badge.toUpperCase()}
        </span>
      )}

      {/* Wish button */}
      <button
        onClick={handleWish}
        aria-label={isWished ? 'Quitar de lista' : 'Guardar en lista'}
        style={{
          position: 'absolute', top: 8, right: 8, zIndex: 1,
          width: 32, height: 32, borderRadius: '50%',
          border: 'none', background: 'rgba(255,255,255,.9)',
          fontSize: 16, cursor: 'pointer',
          transition: 'transform .15s',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: isWished ? '#CC0C39' : '#888',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.15)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        {isWished ? '♥' : '♡'}
      </button>

      {/* Imagen */}
      <div style={{
        height: 150, background: '#f7f8fa',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 60, borderBottom: '1px solid var(--border)',
      }}>
        {p.icon}
      </div>

      {/* Body */}
      <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <p style={{ fontSize: 11, color: 'var(--info)', fontWeight: 600 }}>
          {p.seller}
        </p>

        <h3 style={{
          fontSize: 14, fontWeight: 500, lineHeight: 1.35,
          color: 'var(--text)',
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {sanitize(p.name)}
        </h3>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ color: 'var(--brand-dark)', fontSize: 12 }}>
            {'★'.repeat(Math.round(p.rating))}{'☆'.repeat(5 - Math.round(p.rating))}
          </span>
          <span style={{ fontSize: 11, color: 'var(--info)' }}>
            ({Format.number(p.reviews)})
          </span>
        </div>

        {/* Precio */}
        <div style={{ marginTop: 4 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#0F1111' }}>
              {Format.price(p.price)}
            </span>
            {p.oldPrice && (
              <span style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'line-through' }}>
                {Format.price(p.oldPrice)}
              </span>
            )}
          </div>
          {p.price >= 30 && (
            <p style={{ fontSize: 11, color: 'var(--success)', fontWeight: 500 }}>
              ✓ Envío GRATIS
            </p>
          )}
        </div>

        {/* Stock */}
        <p style={{ fontSize: 12, color: isLow ? 'var(--danger)' : inStock ? 'var(--success)' : 'var(--text-3)' }}>
          {inStock ? (isLow ? `¡Solo quedan ${p.stock}!` : 'En stock') : 'Sin stock'}
        </p>

        {/* Botón */}
        <button
          onClick={handleAdd}
          disabled={!inStock}
          className={`btn ${inStock ? 'btn-primary' : 'btn-secondary'} btn-full btn-sm`}
          style={{ marginTop: 'auto' }}
        >
          {inStock ? '+ Agregar al carrito' : 'Sin stock'}
        </button>
      </div>
    </article>
  );
}
