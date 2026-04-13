import { useStore } from '../store/useStore';

const BANNERS = [
  { bg: '#131921', title: 'Tech de última generación', sub: 'Teclados, audífonos y más', cat: 'tech',    emoji: '💻', cta: 'Ver Tech' },
  { bg: '#1a3a2a', title: 'Moda que te define',         sub: 'Ropa y accesorios premium', cat: 'ropa',   emoji: '👗', cta: 'Ver Moda' },
  { bg: '#2d1f3d', title: 'Libros para crecer',         sub: 'Python, Clean Code y más',  cat: 'libros', emoji: '📚', cta: 'Ver Libros' },
];

export default function Hero() {
  const setFilter = useStore(s => s.setFilter);

  return (
    <section style={{ padding: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      {/* Banner principal */}
      <div
        style={{
          flex: '2 1 300px',
          background: 'linear-gradient(135deg, #131921, #232F3E)',
          borderRadius: '8px',
          padding: '40px 32px',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          minHeight: 200,
        }}
      >
        <div>
          <span style={{
            background: 'var(--brand)', color: 'var(--accent)',
            fontSize: 11, fontWeight: 700, padding: '2px 10px',
            borderRadius: '50px', display: 'inline-block', marginBottom: 12,
          }}>
            ✦ OFERTAS DEL DÍA
          </span>
          <h1 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2, marginBottom: 8 }}>
            Compra inteligente,<br />
            <span style={{ color: 'var(--brand)' }}>ahorra más.</span>
          </h1>
          <p style={{ color: '#ccc', fontSize: 14, marginBottom: 20 }}>
            Envío gratis en compras sobre $30
          </p>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => {
              document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Ver ofertas →
          </button>
        </div>
        <div style={{ fontSize: 90, flexShrink: 0 }}>🛍️</div>
      </div>

      {/* Banners secundarios */}
      <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {BANNERS.slice(0, 2).map(b => (
          <div
            key={b.cat}
            onClick={() => setFilter({ category: b.cat as 'tech' | 'ropa' | 'libros' })}
            style={{
              background: b.bg, borderRadius: 8,
              padding: '18px 20px', color: '#fff',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              cursor: 'pointer', flex: 1,
              transition: 'opacity .15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '.85')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
          >
            <div>
              <p style={{ fontSize: 12, color: '#ccc', marginBottom: 4 }}>{b.sub}</p>
              <p style={{ fontSize: 15, fontWeight: 700 }}>{b.title}</p>
              <p style={{ fontSize: 12, color: 'var(--brand)', marginTop: 6 }}>{b.cta} →</p>
            </div>
            <span style={{ fontSize: 36 }}>{b.emoji}</span>
          </div>
        ))}
      </div>

      {/* Stats bar */}
      <div style={{
        width: '100%',
        background: 'var(--surface)',
        borderRadius: 8,
        display: 'flex',
        flexWrap: 'wrap',
        padding: '14px 24px',
        gap: 0,
        border: '1px solid var(--border)',
      }}>
        {[
          { icon: '🚚', label: 'Envío gratis', sub: 'Compras +$30' },
          { icon: '🔒', label: 'Pago seguro', sub: 'SSL 256-bit' },
          { icon: '↩️', label: 'Devoluciones', sub: '30 días' },
          { icon: '⭐', label: '4.9 / 5 estrellas', sub: '+8,000 reseñas' },
        ].map((s, i) => (
          <div key={i} style={{
            flex: '1 1 140px', display: 'flex', alignItems: 'center', gap: 10,
            padding: '6px 20px',
            borderRight: i < 3 ? '1px solid var(--border)' : 'none',
          }}>
            <span style={{ fontSize: 22 }}>{s.icon}</span>
            <div>
              <p style={{ fontWeight: 700, fontSize: 13 }}>{s.label}</p>
              <p style={{ fontSize: 11, color: 'var(--text-2)' }}>{s.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
