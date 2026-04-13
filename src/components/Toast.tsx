import { useToasts, useStore } from '../store/useStore';
import type { ToastItem } from '../types';

const ICONS: Record<string, string> = {
  success: '✓', error: '✕', warning: '⚠', info: 'ℹ',
};
const COLORS: Record<string, string> = {
  success: '#067D62', error: '#CC0C39', warning: '#F59400', info: '#0066C0',
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const removeToast = useStore(s => s.removeToast);

  return (
    <div
      onClick={() => removeToast(toast.id)}
      style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        background: '#fff', borderLeft: `4px solid ${COLORS[toast.type]}`,
        padding: '12px 16px', borderRadius: '6px',
        boxShadow: '0 4px 16px rgba(0,0,0,.14)',
        fontSize: '14px', fontWeight: 500, cursor: 'pointer',
        minWidth: '240px', maxWidth: '320px', pointerEvents: 'all',
        animation: 'slideUp .2s ease',
      }}
    >
      <span style={{ color: COLORS[toast.type], fontSize: '16px', fontWeight: 700 }}>
        {ICONS[toast.type]}
      </span>
      <span style={{ flex: 1, color: '#0f1111' }}>{toast.message}</span>
    </div>
  );
}

export default function Toast() {
  const toasts = useToasts();

  return (
    <div id="toast-root" aria-live="polite">
      {toasts.map(t => <ToastCard key={t.id} toast={t} />)}
    </div>
  );
}
