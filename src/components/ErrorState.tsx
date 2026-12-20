import { texts } from "../texts";

export function ErrorState({ text = texts.common.loadingError, onRetry }: { text?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
      <p className="text-hint">{text}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="h-11 rounded-xl bg-accent px-6 text-accent-text">
          {texts.common.retry}
        </button>
      )}
    </div>
  );
}
