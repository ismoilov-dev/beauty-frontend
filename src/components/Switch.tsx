export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button" role="switch" aria-checked={checked} aria-label={label}
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
      className="flex h-11 w-14 shrink-0 items-center justify-center"
    >
      <span className={`flex h-7 w-12 items-center rounded-full px-0.5 ${checked ? "bg-accent justify-end" : "bg-bg-2 justify-start border border-hint"}`}>
        <span className="h-6 w-6 rounded-full bg-white" />
      </span>
    </button>
  );
}
