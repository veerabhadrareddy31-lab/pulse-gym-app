import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProtectedRoute, PublicOnlyRoute } from '@/components/ProtectedRoute';

import LandingPage from '@/pages/landing/LandingPage';
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import CheckoutPage from '@/pages/CheckoutPage';
import PaymentSuccessPage from '@/pages/PaymentSuccessPage';
import ContactPage from '@/pages/ContactPage';
import VerifyMembershipPage from '@/pages/VerifyMembershipPage';

import DashboardPage from '@/pages/dashboard/DashboardPage';
import MembershipCardPage from '@/pages/dashboard/MembershipCardPage';
import PaymentsPage from '@/pages/dashboard/PaymentsPage';
import RenewPage from '@/pages/dashboard/RenewPage';
import ProfilePage from '@/pages/dashboard/ProfilePage';

import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminMembersPage from '@/pages/admin/AdminMembersPage';
import AdminPlansPage from '@/pages/admin/AdminPlansPage';
import AdminPaymentsPage from '@/pages/admin/AdminPaymentsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 pt-16 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-brand-400">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold text-white">Page not found</h1>
        <p className="mt-2 text-ink-400">The page you're looking for doesn't exist.</p>
        <a href="/" className="btn-primary mt-6 inline-flex">Back home</a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <div className="flex-1">
              <Routes>
                {/* Public */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/verify-membership" element={<VerifyMembershipPage />} />

                {/* Auth */}
                <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
                <Route path="/signup" element={<PublicOnlyRoute><SignupPage /></PublicOnlyRoute>} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Checkout + success */}
                <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccessPage /></ProtectedRoute>} />

                {/* Member dashboard */}
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/dashboard/card" element={<ProtectedRoute><MembershipCardPage /></ProtectedRoute>} />
                <Route path="/dashboard/payments" element={<ProtectedRoute><PaymentsPage /></ProtectedRoute>} />
                <Route path="/dashboard/renew" element={<ProtectedRoute><RenewPage /></ProtectedRoute>} />
                <Route path="/dashboard/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                {/* Admin */}
                <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboardPage /></ProtectedRoute>} />
                <Route path="/admin/members" element={<ProtectedRoute adminOnly><AdminMembersPage /></ProtectedRoute>} />
                <Route path="/admin/plans" element={<ProtectedRoute adminOnly><AdminPlansPage /></ProtectedRoute>} />
                <Route path="/admin/payments" element={<ProtectedRoute adminOnly><AdminPaymentsPage /></ProtectedRoute>} />

                {/* 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
