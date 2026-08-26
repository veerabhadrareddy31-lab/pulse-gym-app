export function formatCurrency(paise: number, currency = 'INR'): string {
  const value = paise / 100;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `₹${value}`;
  }
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = {}): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...opts,
  });
}

export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function daysBetween(a: Date, b: Date): number {
  const ms = b.getTime() - a.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

export function daysRemaining(expiry: string): number {
  return daysBetween(new Date(), new Date(expiry));
}

export function isMembershipActive(expiry: string): boolean {
  return new Date() <= new Date(expiry);
}

export function membershipProgress(start: string, expiry: string): number {
  const startMs = new Date(start).getTime();
  const endMs = new Date(expiry).getTime();
  const now = Date.now();
  if (now >= endMs) return 100;
  if (now <= startMs) return 0;
  return Math.min(100, Math.max(0, ((now - startMs) / (endMs - startMs)) * 100));
}

export function planDurationLabel(days: number): string {
  if (days >= 365) {
    const y = Math.round(days / 365);
    return `${y} year${y > 1 ? 's' : ''}`;
  }
  if (days >= 30) {
    const m = Math.round(days / 30);
    return `${m} month${m > 1 ? 's' : ''}`;
  }
  return `${days} days`;
}

export function classNames(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
