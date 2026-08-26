import { Link } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { Instagram, Twitter, Youtube, MapPin, Mail, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-white/[0.06] bg-ink-950/60">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-ink-400">
              PULSE is a premium training environment built for people who want more than a workout.
              Train smarter, live stronger, become unstoppable.
            </p>
            <div className="mt-5 flex gap-3">
              {[Instagram, Twitter, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-ink-300 transition-colors hover:border-brand-500/40 hover:text-brand-400"
                  aria-label="social link"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-ink-100">Explore</h4>
            <ul className="mt-4 space-y-2 text-sm text-ink-400">
              <li><Link to="/" className="hover:text-ink-100">Home</Link></li>
              <li><Link to="/#memberships" className="hover:text-ink-100">Memberships</Link></li>
              <li><Link to="/#facilities" className="hover:text-ink-100">Facilities</Link></li>
              <li><Link to="/contact" className="hover:text-ink-100">Contact</Link></li>
              <li><Link to="/verify-membership" className="hover:text-ink-100">Verify Membership</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-ink-100">Reach us</h4>
            <ul className="mt-4 space-y-3 text-sm text-ink-400">
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" /> 24 Atlas Avenue, Indiranagar, Bengaluru 560038</li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-brand-400" /> +91 80 4567 8900</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-brand-400" /> hello@pulse.fit</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-ink-500 sm:flex-row">
          <p>© {new Date().getFullYear()} PULSE Fitness. All rights reserved.</p>
          <p>Crafted for people who refuse average.</p>
        </div>
      </div>
    </footer>
  );
}
