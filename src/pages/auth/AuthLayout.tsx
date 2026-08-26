import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ArrowLeft } from 'lucide-react';

const sideImg = 'https://images.pexels.com/photos/5327551/pexels-photo-5327551.jpeg?auto=compress&cs=tinysrgb&h=900&w=800';

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative min-h-[100svh] lg:grid lg:grid-cols-2">
      {/* Visual side */}
      <div className="relative hidden overflow-hidden lg:block">
        <img src={sideImg} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-ink-950/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/40 to-transparent" />
        <div className="absolute bottom-12 left-12 max-w-md">
          <p className="font-display text-3xl font-bold leading-tight text-white">
            “The pain you feel today is the strength you feel tomorrow.”
          </p>
          <p className="mt-3 text-sm text-ink-300">Welcome to PULSE — where discipline meets design.</p>
        </div>
      </div>

      {/* Form side */}
      <div className="relative flex min-h-[100svh] flex-col justify-center px-4 py-12 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-ink-400 hover:text-ink-100">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
          <div className="mt-8">
            <Logo />
            <h1 className="mt-6 font-display text-3xl font-bold text-white">{title}</h1>
            <p className="mt-2 text-ink-400">{subtitle}</p>
          </div>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-ink-400">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
