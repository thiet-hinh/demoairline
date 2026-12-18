import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useDemoControl } from '../../contexts/DemoControlContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useDemoControl();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none">
      {toasts.map((t) => {
        const styles = {
          success: 'bg-emerald-50 border-emerald-300 text-emerald-950',
          error: 'bg-rose-50 border-rose-300 text-rose-950',
          warning: 'bg-amber-50 border-amber-300 text-amber-950',
          info: 'bg-vna-50 border-vna-300 text-vna-950',
        }[t.type];

        const Icon = {
          success: CheckCircle2,
          error: AlertCircle,
          warning: AlertTriangle,
          info: Info,
        }[t.type];

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all ${styles}`}
          >
            <Icon className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold">{t.title}</div>
              {t.description && <p className="text-xs mt-0.5 opacity-90 leading-relaxed">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Đóng thông báo"
              className="p-1 rounded-lg hover:bg-black/5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
