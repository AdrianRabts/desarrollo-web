import { useEffect, useState } from 'react';

/** Debounce hook — retrasa la actualización de un valor */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/** Bloquea el scroll del body cuando un modal está abierto */
export function useLockScroll(active: boolean): void {
  useEffect(() => {
    document.body.style.overflow = active ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [active]);
}

/** Cierra con tecla Escape */
export function useEscapeKey(onClose: () => void): void {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);
}

/** Genera un ID único simple */
export const uid = (): number => Date.now() + Math.random();

/** Calcula el porcentaje de descuento */
export const discountPct = (price: number, oldPrice: number): number =>
  Math.round(((oldPrice - price) / oldPrice) * 100);
