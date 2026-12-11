import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SupabaseSetupNotice from '../components/auth/SupabaseSetupNotice';

export default function SignupPage() {
  const { signUp, user, isConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  if (!isConfigured) {
    return <SupabaseSetupNotice />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await signUp({ email, password, fullName });

      if (data?.session) {
        showToast({
          title: 'Account created!',
          message: 'Your TaskFlow workspace is ready.',
          type: 'success',
        });
        navigate('/', { replace: true });
      } else {
        setVerificationSent(true);
        showToast({
          title: 'Check your inbox',
          message: 'Please confirm your email address to sign in.',
          type: 'info',
        });
      }
    } catch (err) {
      setFormError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1220] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/35 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-[#22C55E]" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-[#F8FAFC]">TaskFlow</span>
        </div>

        <div className="bg-[#111C2E] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8">
          {verificationSent ? (
            <div className="text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-[#22C55E]/15 border border-[#22C55E]/30 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-[#22C55E]" />
              </div>
              <h1 className="text-xl font-bold text-[#F8FAFC] mb-2">Verify your email</h1>
              <p className="text-sm text-[#94A3B8] mb-6">
                We&apos;ve sent a confirmation link to <strong className="text-[#F8FAFC]">{email}</strong>.
                Click the link in your inbox, then return to sign in.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm transition-colors"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-xl font-bold text-[#F8FAFC]">Create your TaskFlow account</h1>
                <p className="text-sm text-[#94A3B8] mt-1">
                  Start organizing your day with smart deadlines and priorities.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="signup-name" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-email" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-password" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 transition-colors"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] p-1 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-confirm" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="signup-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 transition-colors"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 shadow-lg shadow-[#22C55E]/20"
                >
                  <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="text-center text-sm text-[#94A3B8] mt-6">
                Already have an account?{' '}
                <Link to="/login" className="text-[#86EFAC] hover:text-[#22C55E] font-semibold transition-colors">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
