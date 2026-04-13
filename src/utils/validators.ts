// ============================================================
//  CAPA 2 — VALIDATORS
//  Reglas de negocio para validación de inputs
// ============================================================

export const Validators = {
  email: (v: string): boolean =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),

  minLength: (v: string, n: number): boolean =>
    v.trim().length >= n,

  cardNumber: (v: string): boolean =>
    /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/.test(v.trim()),

  expiry: (v: string): boolean => {
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(v.trim())) return false;
    const [month, year] = v.split('/').map(Number);
    const now = new Date();
    const expDate = new Date(2000 + year, month - 1);
    return expDate > now;
  },

  cvv: (v: string): boolean =>
    /^\d{3,4}$/.test(v.trim()),

  password: (v: string): { ok: boolean; error?: string } => {
    if (v.length < 8)             return { ok: false, error: 'Mínimo 8 caracteres.' };
    if (!/[A-Z]/.test(v))         return { ok: false, error: 'Necesita al menos una mayúscula.' };
    if (!/\d/.test(v))            return { ok: false, error: 'Necesita al menos un número.' };
    return { ok: true };
  },

  passStrength: (v: string): number => {
    let score = 0;
    if (v.length >= 8)              score++;
    if (v.length >= 12)             score++;
    if (/[A-Z]/.test(v))            score++;
    if (/\d/.test(v))               score++;
    if (/[!@#$%^&*()_+\-=[\]{}]/.test(v)) score++;
    return score; // 0–5
  },
};

export const Format = {
  price: (n: number): string => `$${n.toFixed(2)}`,

  card: (v: string): string =>
    v.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19),

  expiry: (v: string): string => {
    const d = v.replace(/\D/g, '');
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2, 4)}` : d;
  },

  stars: (r: number): string =>
    '★'.repeat(Math.floor(r)) + (r % 1 >= 0.5 ? '⭑' : '') + '☆'.repeat(5 - Math.ceil(r)),

  number: (n: number): string =>
    new Intl.NumberFormat('es-EC').format(n),
};

/** Escapa HTML — previene XSS */
export const sanitize = (str: string): string => {
  const d = document.createElement('div');
  d.textContent = String(str);
  return d.innerHTML;
};
