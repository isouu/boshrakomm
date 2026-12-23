import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorStateCardProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export function ErrorStateCard({
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}: ErrorStateCardProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-[#F0DFE3] bg-[#FDF7F8]/60 px-6 py-12 text-center sm:py-14"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F0DFE3] bg-white text-[#8F3D4B]">
        <AlertCircle className="h-6 w-6" strokeWidth={1.7} />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-[#29182B] sm:text-xl">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#595456] sm:text-[15px]">
        {description}
      </p>

      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#29182B] px-6 text-sm font-semibold text-white hover:bg-[#3C253F]"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>{actionLabel}</span>
            </button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E5E5E5] bg-white px-6 text-sm font-medium text-[#29182B] hover:border-[#C5A059]"
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
