import { Check, Heart, Undo2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'rose'
      ? 'bg-[#8F3D4B] text-white'
      : toast.tone === 'gold'
        ? 'bg-[#29182B] text-white'
        : 'bg-[#29182B] text-white';

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4"
    >
      <div
        key={toast.id}
        className={`animate-toast-in pointer-events-auto flex w-auto max-w-[calc(100vw-2rem)] sm:max-w-md flex-wrap sm:flex-nowrap items-center justify-center gap-2.5 rounded-xl px-4 py-3 shadow-lg ${toneClass}`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {toast.tone === 'gold' ? (
            <Heart className="h-4 w-4 shrink-0 fill-[#C5A059] text-[#C5A059]" />
          ) : (
            <Check className="h-4 w-4 shrink-0 text-[#C5A059]" strokeWidth={2.2} />
          )}
          <span className="min-w-0 text-sm sm:text-[15px] font-medium leading-snug">{toast.text}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={toast.onAction}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#C5A059] px-3 py-1 text-sm font-semibold text-[#29182B] hover:bg-[#E0C58A] whitespace-nowrap shrink-0"
            >
              <Undo2 className="h-3.5 w-3.5 shrink-0" />
              <span>{toast.actionLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={dismissToast}
            aria-label="إغلاق التنبيه"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg opacity-85 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
