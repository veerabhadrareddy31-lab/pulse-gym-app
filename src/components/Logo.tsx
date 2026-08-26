import { Dumbbell } from 'lucide-react';

export function Logo({ className = '', showText = true }: { className?: string; showText?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-glow">
        <Dumbbell className="h-5 w-5 text-ink-950" strokeWidth={2.5} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-gold-400 ring-2 ring-ink-950" />
      </div>
      {showText && (
        <span className="font-display text-xl font-extrabold tracking-tight text-ink-100">
          PULSE<span className="text-brand-400">.</span>
        </span>
      )}
    </div>
  );
}
