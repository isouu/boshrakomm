import { useEffect, useState } from 'react';
import { Wifi, WifiOff, X } from 'lucide-react';

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [dismissed, setDismissed] = useState(false);
  const [showRestored, setShowRestored] = useState(false);

  useEffect(() => {
    const onOffline = () => {
      setIsOnline(false);
      setDismissed(false);
      setShowRestored(false);
    };
    const onOnline = () => {
      setIsOnline(true);
      setDismissed(false);
      setShowRestored(true);
      const timer = window.setTimeout(() => setShowRestored(false), 3200);
      return () => window.clearTimeout(timer);
    };

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (isOnline && !showRestored) return null;
  if (!isOnline && dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`border-b px-3 py-2.5 sm:px-6 ${
        isOnline
          ? 'border-[#D5E6DC] bg-[#F4FAF6] text-[#23543A]'
          : 'border-[#F0DFE3] bg-[#FDF7F8] text-[#6E2D39]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex min-w-0 items-center gap-2">
          {isOnline ? (
            <Wifi className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          ) : (
            <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          )}
          <span className="min-w-0 leading-snug">
            {isOnline
              ? 'عاد الاتصال بالإنترنت.'
              : 'انقطع الاتصال بالإنترنت. يمكنك مواصلة التصفح، لكن إرسال الطلب عبر واتساب يحتاج اتصالاً.'}
          </span>
        </div>

        {!isOnline && (
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="إخفاء التنبيه"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
