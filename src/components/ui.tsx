import { Loader2 } from 'lucide-react';

export function Loader({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-16 text-ink-300 ${className}`}>
      <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}

export function FullPageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <Loader label={label} />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      {icon && <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-white/[0.04] text-ink-300">{icon}</div>}
      <h3 className="text-lg font-semibold text-ink-100">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatusBadge({ active, className = '' }: { active: boolean; className?: string }) {
  return (
    <span
      className={`chip ${
        active
          ? 'bg-brand-500/15 text-brand-300 border border-brand-500/30'
          : 'bg-danger-500/15 text-danger-400 border border-danger-500/30'
      } ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-brand-400 animate-pulse' : 'bg-danger-400'}`} />
      {active ? 'ACTIVE' : 'EXPIRED'}
    </span>
  );
}
