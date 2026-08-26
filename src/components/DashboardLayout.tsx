import { useEffect, useState } from 'react';
import { Link, NavLink as RrNavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, CreditCard, IdCard, Receipt, RotateCw, UserCog, LogOut, Menu, X,
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';
import { classNames } from '@/lib/format';
import type { ReactNode } from 'react';

const memberNav = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/card', label: 'Membership Card', icon: IdCard },
  { to: '/dashboard/payments', label: 'Payments', icon: CreditCard },
  { to: '/dashboard/renew', label: 'Renew', icon: RotateCw },
  { to: '/dashboard/profile', label: 'Profile', icon: UserCog },
];

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/members', label: 'Members', icon: IdCard },
  { to: '/admin/plans', label: 'Plans', icon: CreditCard },
  { to: '/admin/payments', label: 'Payments', icon: Receipt },
];

export function DashboardLayout({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { profile, signOut } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const items = admin ? adminNav : memberNav;

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  return (
    <div className="min-h-screen pt-16">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Sidebar - desktop */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="card-premium p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-500/15 font-bold text-brand-300">
                  {(profile?.full_name || 'U').slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-100">{profile?.full_name || 'Member'}</p>
                  <p className="truncate text-xs text-ink-400">{admin ? 'Administrator' : 'Member'}</p>
                </div>
              </div>
            </div>

            <nav className="card-premium p-3">
              {items.map((it) => (
                <NavLink key={it.to} {...it} />
              ))}
              <div className="my-2 h-px bg-white/[0.06]" />
              <Link to="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink-300 hover:bg-white/[0.04] hover:text-ink-100">
                <LayoutDashboard className="h-4 w-4" /> Back to site
              </Link>
              <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink-300 hover:bg-white/[0.04] hover:text-ink-100">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </nav>
          </div>
        </aside>

        {/* Mobile top bar */}
        <div className="lg:hidden fixed left-0 right-0 top-16 z-30 border-b border-white/[0.06] bg-ink-950/90 backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 py-3">
            <Logo showText={false} />
            <button onClick={() => setOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          {open && (
            <nav className="border-t border-white/[0.06] p-3">
              {items.map((it) => (
                <NavLink key={it.to} {...it} />
              ))}
              <button onClick={signOut} className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink-300 hover:bg-white/[0.04]">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </nav>
          )}
        </div>

        <main className="min-w-0 flex-1 pt-14 lg:pt-0">{children}</main>
      </div>
    </div>
  );
}

function NavLink({ to, label, icon: Icon, end }: { to: string; label: string; icon: typeof LayoutDashboard; end?: boolean }) {
  return (
    <RrNavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        classNames(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
          isActive ? 'bg-brand-500/10 text-brand-300' : 'text-ink-300 hover:bg-white/[0.04] hover:text-ink-100'
        )
      }
    >
      <Icon className="h-4 w-4" /> {label}
    </RrNavLink>
  );
}
