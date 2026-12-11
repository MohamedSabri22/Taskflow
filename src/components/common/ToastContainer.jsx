import { AlertCircle, AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    iconColor: 'text-[#22C55E]',
    border: 'border-[#22C55E]/30',
  },
  error: {
    icon: AlertCircle,
    iconColor: 'text-red-400',
    border: 'border-red-500/35',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-orange-400',
    border: 'border-orange-500/35',
  },
  info: {
    icon: Info,
    iconColor: 'text-[#86EFAC]',
    border: 'border-white/15',
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.icon;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto bg-[#172438]/95 backdrop-blur-md border ${style.border} rounded-xl shadow-2xl p-3.5 flex items-start gap-3 animate-slide-up`}
            role="status"
          >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${style.iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#F8FAFC]">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-[#94A3B8] mt-0.5 line-clamp-2">{toast.message}</p>
              )}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction();
                    dismissToast(toast.id);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#22C55E]/15 hover:bg-[#22C55E]/25 text-[#86EFAC] text-xs font-semibold border border-[#22C55E]/30 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#94A3B8] hover:text-[#F8FAFC] p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
