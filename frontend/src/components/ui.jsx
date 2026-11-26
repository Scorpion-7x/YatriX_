// Small shared UI pieces.

export function Alert({ type = "error", children, onClose }) {
  if (!children) return null;
  const styles = {
    error: "border-red-200 bg-red-50 text-red-800",
    success: "border-sea/30 bg-sea/10 text-sea",
    info: "border-saffron/40 bg-saffron/10 text-amber-900",
  };
  return (
    <div role="alert" className={`fade-in flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${styles[type]}`}>
      <span>{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="font-bold opacity-60 hover:opacity-100" aria-label="Dismiss">
          ✕
        </button>
      )}
    </div>
  );
}

export function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex items-center gap-3 py-8 text-ink-soft">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-clay" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-4xl font-bold leading-tight md:text-5xl">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }) {
  return (
    <div className="card flex flex-col items-center py-14 text-center">
      <div className="mb-3 text-5xl">{icon}</div>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mt-2 max-w-sm text-ink-soft">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
