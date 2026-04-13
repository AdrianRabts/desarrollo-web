import { useStore, useCart } from '../store/useStore';
import { Format } from '../utils/validators';
import { useLockScroll, useEscapeKey } from '../utils/helpers';

export default function CartDrawer() {
  const cart        = useCart();
  const changeQty   = useStore(s => s.changeQty);
  const removeFromCart = useStore(s => s.removeFromCart);
  const clearCart   = useStore(s => s.clearCart);
  const subtotal    = useStore(s => s.cartSubtotal());
  const shipping    = useStore(s => s.cartShipping());
  const total       = useStore(s => s.cartTotal());
  const openModal   = useStore(s => s.openModal);
  const closeModal  = useStore(s => s.closeModal);
  const addToast    = useStore(s => s.addToast);

  useLockScroll(true);
  useEscapeKey(closeModal);

  const handleCheckout = () => {
    if (!cart.length) { addToast('El carrito está vacío', 'warning'); return; }
    openModal('checkout');
  };

  return (
    <div
      className="modal-overlay"
      style={{ alignItems: 'stretch', padding: 0, justifyContent: 'flex-end' }}
      onClick={closeModal}
    >
      <div className="modal-drawer" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2>🛒 Carrito ({cart.length} productos)</h2>
          <button className="modal-close" onClick={closeModal} aria-label="Cerrar">&times;</button>
        </div>

        {/* Items */}
        <div className="modal-body" style={{ gap: 10, display: 'flex', flexDirection: 'column' }}>
          {!cart.length ? (
            <div className="text-center" style={{ padding: '40px 0' }}>
              <p style={{ fontSize: 40, marginBottom: 8 }}>🛒</p>
              <p className="text-muted">Tu carrito está vacío</p>
            </div>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} style={{
                  display: 'flex', gap: 10, padding: 10,
                  border: '1px solid var(--border)', borderRadius: 6,
                  alignItems: 'center',
                }}>
                  <span style={{ fontSize: 32, flexShrink: 0 }}>{item.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.name}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-2)' }}>
                      {Format.price(item.price)} c/u · subtotal: <strong>{Format.price(item.price * item.qty)}</strong>
                    </p>
                  </div>

                  {/* Qty controls */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                    <button
                      onClick={() => changeQty(item.id, -1)}
                      style={{ width: 26, height: 26, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--surface-2)', cursor: 'pointer', fontSize: 16 }}
                    >−</button>
                    <span style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{item.qty}</span>
                    <button
                      onClick={() => changeQty(item.id, +1)}
                      style={{ width: 26, height: 26, border: '1px solid var(--border)', borderRadius: 4, background: 'var(--surface-2)', cursor: 'pointer', fontSize: 16 }}
                    >+</button>
                  </div>

                  <button
                    onClick={() => { removeFromCart(item.id); addToast('Producto eliminado', 'info'); }}
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: 18, cursor: 'pointer', flexShrink: 0 }}
                    aria-label="Eliminar"
                  >×</button>
                </div>
              ))}

              {cart.length > 1 && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => { clearCart(); addToast('Carrito vaciado', 'info'); }}
                  style={{ color: 'var(--danger)', alignSelf: 'flex-start' }}
                >
                  🗑 Vaciar carrito
                </button>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Progress envío gratis */}
          {subtotal < 30 && (
            <div style={{ background: '#FFF3E0', borderRadius: 6, padding: '8px 12px', fontSize: 12 }}>
              <p style={{ color: 'var(--brand-dark)', fontWeight: 500 }}>
                🚚 Te faltan {Format.price(30 - subtotal)} para envío gratis
              </p>
              <div style={{ background: '#FFD399', borderRadius: 4, height: 4, marginTop: 6, overflow: 'hidden' }}>
                <div style={{ background: 'var(--brand)', height: '100%', width: `${Math.min((subtotal / 30) * 100, 100)}%`, borderRadius: 4, transition: 'width .4s' }} />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)' }}>
              <span>Subtotal</span><span>{Format.price(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)' }}>
              <span>Envío</span>
              <span style={{ color: shipping === 0 ? 'var(--success)' : 'inherit' }}>
                {shipping === 0 ? 'GRATIS' : Format.price(shipping)}
              </span>
            </div>
            <hr className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 16 }}>
              <span>Total</span><span>{Format.price(total)}</span>
            </div>
          </div>

          <button className="btn btn-primary btn-full btn-lg" onClick={handleCheckout}>
            Proceder al pago →
          </button>
          <button className="btn btn-ghost btn-full btn-sm" onClick={closeModal}>
            Seguir comprando
          </button>
        </div>
      </div>
    </div>
  );
}
