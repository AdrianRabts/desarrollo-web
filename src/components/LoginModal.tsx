import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Validators } from '../utils/validators';
import { useLockScroll, useEscapeKey } from '../utils/helpers';

type Tab = 'login' | 'register';

export default function LoginModal() {
  const closeModal = useStore(s => s.closeModal);
  const login      = useStore(s => s.login);
  const register   = useStore(s => s.register);
  const addToast   = useStore(s => s.addToast);

  const [tab, setTab]       = useState<Tab>('login');
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Login
  const [email, setEmail]   = useState('');
  const [pass, setPass]     = useState('');

  // Register
  const [rName, setRName]   = useState('');
  const [rEmail, setREmail] = useState('');
  const [rPass, setRPass]   = useState('');
  const passStrength         = Validators.passStrength(rPass);

  useLockScroll(true);
  useEscapeKey(closeModal);

  const STRENGTH_LABELS = ['', 'Muy débil', 'Débil', 'Regular', 'Fuerte', 'Muy fuerte'];
  const STRENGTH_COLORS = ['', '#CC0C39', '#CC0C39', 'var(--warning)', 'var(--success)', 'var(--success)'];

  const handleLogin = async () => {
    setError('');
    if (!email.trim()) { setError('El email es requerido.'); return; }
    if (!pass)         { setError('La contraseña es requerida.'); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 600)); // simula latencia
    const res = login(email.trim(), pass);
    setLoading(false);

    if (!res.ok) { setError(res.error ?? 'Error desconocido.'); return; }
    addToast('¡Bienvenido de vuelta!', 'success');
    closeModal();
  };

  const handleRegister = async () => {
    setError('');
    if (!rName.trim())  { setError('El nombre es requerido.'); return; }
    if (!rEmail.trim()) { setError('El email es requerido.'); return; }
    if (!rPass)         { setError('La contraseña es requerida.'); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const res = register(rName.trim(), rEmail.trim(), rPass);
    setLoading(false);

    if (!res.ok) { setError(res.error ?? 'Error desconocido.'); return; }
    addToast(`¡Cuenta creada! Bienvenido, ${rName.trim()}`, 'success');
    closeModal();
  };

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-box modal-box-sm" onClick={e => e.stopPropagation()}>
        {/* Header con tabs */}
        <div className="modal-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <div className="tab-switch" style={{ flex: 1 }}>
            <button className={`tab-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>
              Iniciar sesión
            </button>
            <button className={`tab-btn ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); setError(''); }}>
              Crear cuenta
            </button>
          </div>
          <button className="modal-close" onClick={closeModal} aria-label="Cerrar">&times;</button>
        </div>

        <div className="modal-body">
          {/* ── LOGIN ── */}
          {tab === 'login' && (
            <>
              <div className="form-group">
                <label htmlFor="l-email">Email</label>
                <input id="l-email" type="email" className="input" value={email}
                  onChange={e => setEmail(e.target.value)} placeholder="tu@email.com"
                  maxLength={100} autoComplete="email"
                  onKeyDown={e => e.key === 'Enter' && handleLogin()} />
              </div>
              <div className="form-group">
                <label htmlFor="l-pass">Contraseña</label>
                <div className="input-wrap">
                  <input id="l-pass" type={showPass ? 'text' : 'password'} className="input"
                    value={pass} onChange={e => setPass(e.target.value)}
                    placeholder="••••••••" maxLength={60} autoComplete="current-password"
                    onKeyDown={e => e.key === 'Enter' && handleLogin()} />
                  <button type="button" className="input-eye" onClick={() => setShowPass(s => !s)}
                    aria-label="Mostrar contraseña">
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              {error && <span className="error-msg">{error}</span>}

              <button className="btn btn-primary btn-full" onClick={handleLogin} disabled={loading}>
                {loading ? 'Verificando...' : 'Entrar'}
              </button>
              <p className="form-hint" style={{ marginTop: 10 }}>
                Demo: admin@shopec.com / Admin1234
              </p>
            </>
          )}

          {/* ── REGISTRO ── */}
          {tab === 'register' && (
            <>
              <div className="form-group">
                <label htmlFor="r-name">Nombre completo</label>
                <input id="r-name" type="text" className="input" value={rName}
                  onChange={e => setRName(e.target.value)} placeholder="Juan Pérez"
                  maxLength={80} autoComplete="name" />
              </div>
              <div className="form-group">
                <label htmlFor="r-email">Email</label>
                <input id="r-email" type="email" className="input" value={rEmail}
                  onChange={e => setREmail(e.target.value)} placeholder="tu@email.com"
                  maxLength={100} autoComplete="email" />
              </div>
              <div className="form-group">
                <label htmlFor="r-pass">Contraseña</label>
                <div className="input-wrap">
                  <input id="r-pass" type={showPass ? 'text' : 'password'} className="input"
                    value={rPass} onChange={e => setRPass(e.target.value)}
                    placeholder="Mínimo 8 · 1 mayúscula · 1 número" maxLength={60}
                    autoComplete="new-password" />
                  <button type="button" className="input-eye" onClick={() => setShowPass(s => !s)}
                    aria-label="Mostrar contraseña">
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
                {/* Barra de fuerza */}
                {rPass && (
                  <div>
                    <div className="pass-bar">
                      <div className="pass-fill" style={{
                        width: `${(passStrength / 5) * 100}%`,
                        background: STRENGTH_COLORS[passStrength],
                      }} />
                    </div>
                    <p style={{ fontSize: 11, color: STRENGTH_COLORS[passStrength], marginTop: 3 }}>
                      {STRENGTH_LABELS[passStrength]}
                    </p>
                  </div>
                )}
              </div>

              {error && <span className="error-msg">{error}</span>}

              <button className="btn btn-primary btn-full" onClick={handleRegister} disabled={loading}>
                {loading ? 'Creando cuenta...' : 'Crear cuenta'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
