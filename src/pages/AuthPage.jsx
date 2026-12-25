import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import StoreLayout from '../components/StoreLayout';
import SEOHead from '../components/SEOHead';
import Icon from '../components/Icon';
import { useStore } from '../context/StoreContext';

export default function AuthPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { showToast } = useStore();
  const isRegister = pathname === '/register';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password.trim() || (isRegister && !form.name.trim())) {
      showToast('Please fill in all required fields.');
      return;
    }
    showToast(isRegister ? 'Account created! Redirecting to your account.' : 'Signed in! Welcome back to Pistara.');
    navigate('/account');
  };

  return (
    <StoreLayout>
      <SEOHead
        title={isRegister ? 'Create Account | Pistara' : 'Sign In | Pistara'}
        description="Sign in or create your Pistara account to track orders, manage saved addresses, and view subscriptions."
        path={pathname}
        robots="noindex, follow"
      />

      <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-12 lg:py-16 flex justify-center">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center mx-auto mb-3 text-light-primary">
              <Icon name={isRegister ? 'person_add' : 'login'} className="text-headline-sm" />
            </div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {isRegister ? 'Create Your Pistara Account' : 'Sign In to Pistara'}
            </h1>
            <p className="text-body-sm text-light-on-surface-variant mt-1">
              {isRegister
                ? 'Track orders, save addresses, and manage monthly dry-fruit boxes.'
                : 'Access your orders, wishlist, and saved delivery addresses.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="auth-name">
                    Full Name *
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
                <div>
                  <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="auth-phone">
                    Mobile Number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="auth-email">
                Email Address *
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div>
              <label className="block text-label-md text-light-on-surface mb-1.5" htmlFor="auth-password">
                Password *
              </label>
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full rounded bg-light-surface border border-light-outline-variant px-4 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-light-primary text-light-on-primary py-3 rounded text-label-lg hover:bg-light-primary-container transition-colors"
            >
              {isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-light-outline-variant text-center text-body-sm text-light-on-surface-variant">
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link to="/login" className="text-light-primary font-semibold hover:underline">
                  Sign In
                </Link>
              </>
            ) : (
              <>
                New to Pistara?{' '}
                <Link to="/register" className="text-light-primary font-semibold hover:underline">
                  Create an Account
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
