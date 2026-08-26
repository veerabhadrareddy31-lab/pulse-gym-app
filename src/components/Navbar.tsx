import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogIn, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';
import { classNames } from '@/lib/format';

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/#about' },
  { label: 'Facilities', to: '/#facilities' },
  { label: 'Memberships', to: '/#memberships' },
  { label: 'Transformations', to: '/#transformations' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { session, isAdmin, profile, signOut } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [loc.pathname, loc.hash]);

  const handleHashLink = (to: string) => {
    setOpen(false);
    if (to.startsWith('/#')) {
      const hash = to.slice(1);
      if (loc.pathname !== '/') {
        nav('/');
        setTimeout(() => {
          document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      nav(to);
    }
  };

  return (
    <header
      className={classNames(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-ink-950/80 backdrop-blur-xl border-b border-white/[0.06]' : 'bg-transparent'
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="PULSE home">
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <button
              key={l.label}
              onClick={() => handleHashLink(l.to)}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-200 transition-colors hover:bg-white/[0.04] hover:text-ink-100"
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {session ? (
            <>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn-ghost px-4 py-2 text-sm">
                {isAdmin ? <><ShieldCheck className="h-4 w-4" /> Admin</> : <><LayoutDashboard className="h-4 w-4" /> Dashboard</>}
              </Link>
              <button onClick={() => signOut().then(() => nav('/'))} className="btn-ghost px-4 py-2 text-sm">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost px-4 py-2 text-sm">
                <LogIn className="h-4 w-4" /> Login
              </Link>
              <Link to="/signup" className="btn-primary px-4 py-2 text-sm">
                Join Now
              </Link>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      <div
        className={classNames(
          'lg:hidden overflow-hidden transition-all duration-300',
          open ? 'max-h-[32rem] border-b border-white/[0.06] bg-ink-950/95 backdrop-blur-xl' : 'max-h-0'
        )}
      >
        <div className="space-y-1 px-4 py-4">
          {links.map((l) => (
            <button
              key={l.label}
              onClick={() => handleHashLink(l.to)}
              className="block w-full rounded-lg px-4 py-3 text-left text-base font-medium text-ink-200 hover:bg-white/[0.04] hover:text-ink-100"
            >
              {l.label}
            </button>
          ))}
          <div className="my-2 h-px bg-white/[0.06]" />
          {session ? (
            <>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="block w-full rounded-lg px-4 py-3 text-left font-medium text-ink-100 hover:bg-white/[0.04]">
                {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
              </Link>
              <button
                onClick={() => signOut().then(() => nav('/'))}
                className="block w-full rounded-lg px-4 py-3 text-left font-medium text-ink-200 hover:bg-white/[0.04]"
              >
                Sign out{profile?.full_name ? ` (${profile.full_name})` : ''}
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link to="/login" className="btn-ghost py-2.5 text-sm">Login</Link>
              <Link to="/signup" className="btn-primary py-2.5 text-sm">Join Now</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
