import { Link } from "react-router-dom";

export function EmptyState({ text, linkText, to }: { text: string; linkText?: string; to?: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center text-hint">
      <p>{text}</p>
      {linkText && to && <Link to={to} className="flex min-h-[44px] items-center text-link">{linkText}</Link>}
    </div>
  );
}
