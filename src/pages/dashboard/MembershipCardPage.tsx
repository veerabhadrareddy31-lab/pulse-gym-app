import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Loader, EmptyState } from '@/components/ui';
import { MembershipCard } from '@/components/MembershipCard';
import { fetchMyMembership, fetchPlans } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import type { Membership, Plan, ActivationResult } from '@/types';

export default function MembershipCardPage() {
  const { profile } = useAuth();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([fetchMyMembership(), fetchPlans()])
      .then(([m, p]) => { setMembership(m); setPlans(p); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const plan = plans.find((p) => p.id === membership?.plan_id);

  return (
    <DashboardLayout>
      <h1 className="font-display text-3xl font-bold text-white">Digital Membership Card</h1>
      <p className="mt-1 text-ink-400">Your card for QR check-in and member verification.</p>

      <div className="mt-8">
        {loading ? (
          <Loader label="Loading your card…" />
        ) : !membership ? (
          <EmptyState
            title="No membership yet"
            description="Activate a membership to get your digital card."
            action={<Link to="/checkout" className="btn-primary">Choose a plan</Link>}
          />
        ) : (
          <div className="flex justify-center">
            <MembershipCard
              ref={cardRef}
              result={{
                membership_id: membership.id,
                member_id: membership.member_id,
                start_date: membership.start_date,
                expiry_date: membership.expiry_date,
                verification_token: membership.verification_token,
                payment_id: '',
                invoice_number: '',
              } as ActivationResult}
              plan={plan}
              memberName={profile?.full_name ?? ''}
              expiry={membership.expiry_date}
              start={membership.start_date}
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
