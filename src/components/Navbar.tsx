import { useState } from 'react';
import { useStore, useUser } from '../store/useStore';
import { CATEGORIES } from '../data/products';
import { useDebounce } from '../utils/helpers';

export default function Navbar() {
  const user         = useUser();
  const cartCount    = useStore(s => s.cartCount());
  const wishCount    = useStore(s => s.wishlist.length);
  const openModal    = useStore(s => s.openModal);
  const logout       = useStore(s => s.logout);
  const addToast     = useStore(s => s.addToast);
  const setFilter    = useStore(s => s.setFilter);
  const filters      = useStore(s => s.filters);

  const [raw, setRaw] = useState('');
  useDebounce(raw, 260); // solo para referencia; setFilter dispara directo

  const handleSearch = (v: string) => {
    setRaw(v);
    setFilter({ query: v });
  };

  const handleLogout = () => {
    logout();
    addToast('Sesión cerrada', 'info');
  };

  return (
    <header>
      {/* Top bar */}
      <div style={{
        background: 'var(--accent)', color: '#fff',
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '0 20px', height: 'var(--navbar-h)',
        position: 'sticky', top: 0, zIndex: 200,
      }}>
        {/* Logo */}
        <a
          href="#"
          onClick={e => { e.preventDefault(); setFilter({ category: 'all', query: '' }); }}
          style={{
            color: 'var(--brand)', fontWeight: 800, fontSize: 22,
            textDecoration: 'none', letterSpacing: '-1px', flexShrink: 0,
          }}
        >
          Shop<span style={{ color: '#fff' }}>EC</span>
        </a>

        {/* Deliver label */}
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 11, lineHeight: 1.2, color: '#ccc', flexShrink: 0 }}>
          <span>Entregar en</span>
          <strong style={{ color: '#fff', fontSize: 13 }}>Guayaquil 090101</strong>
        </div>

        {/* Search */}
        <div style={{ flex: 1, display: 'flex', maxWidth: 620 }}>
          <select
            className="select"
            value={filters.category}
            onChange={e => setFilter({ category: e.target.value as typeof filters.category })}
            style={{
              borderRadius: '4px 0 0 4px', borderRight: 'none',
              background: '#f3f3f3', color: '#0f1111',
              fontSize: 12, height: 38,
            }}
          >
            {CATEGORIES.map(c => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <input
            type="search"
            value={raw}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Buscar en ShopEC..."
            className="input"
            maxLength={120}
            aria-label="Buscar productos"
            style={{
              flex: 1, border: 'none', borderRadius: 0,
              height: 38, fontSize: 14,
            }}
          />
          <button
            className="btn btn-primary"
            style={{ borderRadius: '0 4px 4px 0', height: 38, padding: '0 14px' }}
            aria-label="Buscar"
            onClick={() => setFilter({ query: raw })}
          >
            🔍
          </button>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
          {/* Usuario */}
          <button
            className="btn btn-ghost"
            onClick={() => user ? handleLogout() : openModal('login')}
            style={{ color: '#fff', flexDirection: 'column', gap: 0, padding: '6px 10px' }}
          >
            <span style={{ fontSize: 11, color: '#ccc' }}>
              {user ? `Hola, ${user.name}` : 'Hola, Identifícate'}
            </span>
            <strong style={{ fontSize: 13 }}>
              {user ? 'Cerrar sesión' : 'Cuenta y listas'}
            </strong>
          </button>

          {/* Wishlist */}
          <button
            className="btn btn-ghost"
            onClick={() => openModal('wish')}
            style={{ color: '#fff', flexDirection: 'column', gap: 0, padding: '6px 10px', position: 'relative' }}
            aria-label={`Lista de deseos, ${wishCount} items`}
          >
            <span style={{ fontSize: 11, color: '#ccc' }}>Lista de</span>
            <strong style={{ fontSize: 13 }}>deseos ♡</strong>
            {wishCount > 0 && (
              <span className="badge badge-wish" style={{ position: 'absolute', top: 4, right: 4 }}>{wishCount}</span>
            )}
          </button>

          {/* Carrito */}
          <button
            className="btn btn-ghost"
            onClick={() => openModal('cart')}
            style={{ color: '#fff', gap: 4, padding: '6px 10px', position: 'relative', fontSize: 13 }}
            aria-label={`Carrito, ${cartCount} artículos`}
          >
            <span style={{ fontSize: 26 }}>🛒</span>
            <strong>{cartCount}</strong>
            <span>Carrito</span>
            {cartCount > 0 && (
              <span className="badge badge-cart" style={{ position: 'absolute', top: 4, left: 24 }}>{cartCount}</span>
            )}
          </button>
        </div>
      </div>

      {/* Nav secundaria — categorías */}
      <nav style={{
        background: 'var(--accent-2)', display: 'flex',
        gap: 0, padding: '0 16px', overflowX: 'auto',
      }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setFilter({ category: cat.id as typeof filters.category })}
            style={{
              background: 'none', border: 'none', color: '#fff',
              padding: '8px 14px', fontSize: 13, cursor: 'pointer',
              whiteSpace: 'nowrap', fontWeight: filters.category === cat.id ? 700 : 400,
              borderBottom: filters.category === cat.id ? '2px solid var(--brand)' : '2px solid transparent',
              transition: 'all .15s',
            }}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
