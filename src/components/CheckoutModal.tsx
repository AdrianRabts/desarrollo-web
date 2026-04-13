import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Validators, Format } from '../utils/validators';
import { useLockScroll, useEscapeKey } from '../utils/helpers';
import type { CheckoutData, PayMethod } from '../types';

type Step = 1 | 2;

const INIT: CheckoutData = {
  name: '', email: '', address: '', city: '',
  payMethod: 'card', card: '', expiry: '', cvv: '',
};

export default function CheckoutModal() {
  const closeModal    = useStore(s => s.closeModal);
  const processOrder  = useStore(s => s.processOrder);
  const total         = useStore(s => s.cartTotal());
  const shipping      = useStore(s => s.cartShipping());
  const subtotal      = useStore(s => s.cartSubtotal());
  const addToast      = useStore(s => s.addToast);

  const [step, setStep]     = useState<Step>(1);
  const [data, setData]     = useState<CheckoutData>(INIT);
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  useLockScroll(true);
  useEscapeKey(closeModal);

  const set = (patch: Partial<CheckoutData>) => setData(d => ({ ...d, ...patch }));

  // ── Validación paso 1 ──
  const validateStep1 = (): string | null => {
    if (!Validators.minLength(data.name, 3))    return 'Nombre muy corto.';
    if (!Validators.email(data.email))           return 'Email inválido.';
    if (!Validators.minLength(data.address, 8)) return 'Dirección muy corta.';
    if (!Validators.minLength(data.city, 2))    return 'Ciudad requerida.';
    return null;
  };

  const handleNextStep = () => {
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError('');
    setStep(2);
  };

  // ── Pago ──
  const handlePay = async () => {
    setError('');
    setLoading(true);
    const res = await processOrder(data);
    setLoading(false);
    if (!res.ok) { setError(res.error ?? 'Error al procesar el pago.'); return; }
    addToast('¡Pedido confirmado! Te llegará pronto 🎉', 'success');
    closeModal();
  };

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Finalizar compra</h2>
          <button className="modal-close" onClick={closeModal} aria-label="Cerrar">&times;</button>
        </div>

        <div className="modal-body">
          {/* Indicador de pasos */}
          <div className="steps">
            <div className={`step-dot ${step === 1 ? 'active' : 'done'}`}>1</div>
            <div className="step-line" />
            <div className={`step-dot ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>2</div>
          </div>

          {/* ── PASO 1: Envío ── */}
          {step === 1 && (
            <>
              <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 14 }}>
                Datos de envío
              </p>
              <div className="form-group">
                <label htmlFor="co-name">Nombre completo *</label>
                <input id="co-name" type="text" className="input" value={data.name}
                  onChange={e => set({ name: e.target.value })} placeholder="Juan Pérez"
                  maxLength={80} autoComplete="name" />
              </div>
              <div className="form-group">
                <label htmlFor="co-email">Email de confirmación *</label>
                <input id="co-email" type="email" className="input" value={data.email}
                  onChange={e => set({ email: e.target.value })} placeholder="tu@email.com"
                  maxLength={100} autoComplete="email" />
              </div>
              <div className="form-group">
                <label htmlFor="co-address">Dirección *</label>
                <input id="co-address" type="text" className="input" value={data.address}
                  onChange={e => set({ address: e.target.value })}
                  placeholder="Av. Principal 123, Edificio XYZ" maxLength={120}
                  autoComplete="street-address" />
              </div>
              <div className="form-group">
                <label htmlFor="co-city">Ciudad *</label>
                <input id="co-city" type="text" className="input" value={data.city}
                  onChange={e => set({ city: e.target.value })}
                  placeholder="Guayaquil" maxLength={60} autoComplete="address-level2" />
              </div>
            </>
          )}

          {/* ── PASO 2: Pago ── */}
          {step === 2 && (
            <>
              <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 14 }}>
                Método de pago
              </p>

              {/* Métodos */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                {(['card', 'paypal', 'transfer'] as PayMethod[]).map(pm => (
                  <label key={pm} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 12px', border: `1.5px solid ${data.payMethod === pm ? 'var(--brand)' : 'var(--border)'}`,
                    borderRadius: 6, cursor: 'pointer', fontSize: 14,
                    background: data.payMethod === pm ? 'var(--brand-light)' : 'var(--surface)',
                    transition: 'all .15s',
                  }}>
                    <input type="radio" name="pay" value={pm} checked={data.payMethod === pm}
                      onChange={() => set({ payMethod: pm })} style={{ accentColor: 'var(--brand)' }} />
                    <span>
                      {pm === 'card'     && '💳 Tarjeta crédito / débito'}
                      {pm === 'paypal'   && '🅿️ PayPal'}
                      {pm === 'transfer' && '🏦 Transferencia bancaria'}
                    </span>
                  </label>
                ))}
              </div>

              {/* Campos tarjeta */}
              {data.payMethod === 'card' && (
                <>
                  <div className="form-group">
                    <label htmlFor="co-card">Número de tarjeta</label>
                    <input id="co-card" type="text" className="input" value={data.card}
                      placeholder="•••• •••• •••• ••••" maxLength={19} inputMode="numeric"
                      onChange={e => {
                        const v = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
                        set({ card: v });
                      }} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="co-expiry">Vencimiento</label>
                      <input id="co-expiry" type="text" className="input" value={data.expiry}
                        placeholder="MM/AA" maxLength={5}
                        onChange={e => {
                          const d = e.target.value.replace(/\D/g, '');
                          set({ expiry: d.length >= 3 ? `${d.slice(0,2)}/${d.slice(2,4)}` : d });
                        }} />
                    </div>
                    <div className="form-group">
                      <label htmlFor="co-cvv">CVV</label>
                      <input id="co-cvv" type="text" className="input" value={data.cvv}
                        placeholder="123" maxLength={4} inputMode="numeric"
                        onChange={e => set({ cvv: e.target.value.replace(/\D/g, '') })} />
                    </div>
                  </div>
                </>
              )}

              {/* Resumen del pedido */}
              <div style={{
                background: 'var(--surface-2)', borderRadius: 6, padding: '12px 14px',
                border: '1px solid var(--border)', marginTop: 8,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-2)', marginBottom: 4 }}>
                  <span>Subtotal</span><span>{Format.price(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-2)', marginBottom: 6 }}>
                  <span>Envío</span>
                  <span style={{ color: shipping === 0 ? 'var(--success)' : 'inherit' }}>
                    {shipping === 0 ? 'GRATIS' : Format.price(shipping)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 16, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
                  <span>Total a pagar</span><span>{Format.price(total)}</span>
                </div>
              </div>
            </>
          )}

          {error && <span className="error-msg" style={{ marginTop: 8, display: 'block' }}>{error}</span>}
        </div>

        {/* Footer con acciones */}
        <div className="modal-footer" style={{ display: 'flex', gap: 10 }}>
          {step === 1 ? (
            <>
              <button className="btn btn-secondary" onClick={closeModal} style={{ flex: 1 }}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleNextStep} style={{ flex: 2 }}>
                Continuar al pago →
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-secondary" onClick={() => { setStep(1); setError(''); }} style={{ flex: 1 }}>
                ← Volver
              </button>
              <button className="btn btn-primary" onClick={handlePay} disabled={loading} style={{ flex: 2 }}>
                {loading ? 'Procesando...' : `Pagar ${Format.price(total)}`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
