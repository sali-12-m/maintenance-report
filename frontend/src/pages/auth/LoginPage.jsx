import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';
import ErrorAlert from '../../components/common/ErrorAlert';
import AuthShell from '../../components/auth/AuthShell';
import { CrossedToolsIcon } from '../../components/common/AstuBrand';

const REMEMBERED_EMAIL_KEY = 'cmrms_remembered_email';

export default function LoginPage() {
  const { isAuthenticated, loading, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const registeredMessage = location.state?.registeredMessage || '';
  const prefillEmail = location.state?.prefillEmail || '';
  const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY) || '';

  const [email, setEmail] = useState(prefillEmail || savedEmail);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [showPassword, setShowPassword] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const normalizedEmail = email.trim();
      const user = await login({ email: normalizedEmail, password });
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
      toast.success(`Welcome back, ${user.fullName}!`);
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell cardMaxWidth="max-w-[430px]">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#e9f1fe] text-[#082c66]">
          <CrossedToolsIcon className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-[26px] font-extrabold tracking-tight text-[#072659] sm:text-[28px]">
          Welcome Back!
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Sign in to your CMRMS account
        </p>
      </div>

      <div className="mt-6">
        {registeredMessage && !error && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <p className="text-sm font-medium">{registeredMessage}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <ErrorAlert message={error} />

          <div>
            <label htmlFor="login-email" className="sr-only">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4a628a]" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="input-field rounded-xl border-slate-200/90 py-3 pl-11 pr-4"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="sr-only">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4a628a]" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="input-field rounded-xl border-slate-200/90 py-3 pl-11 pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-[#072659]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-0.5 text-xs sm:text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 text-slate-700 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#052659] focus:ring-[#1c59b8]"
              />
              <span>Remember Me</span>
            </label>
            <button
              type="button"
              onClick={() => setForgotModalOpen(true)}
              className="font-medium text-[#1c59b8] transition-colors hover:text-[#052659]"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full rounded-xl bg-[#052659] py-3 text-[15px] font-semibold shadow-[0_6px_16px_rgba(5,38,89,0.24)] hover:bg-[#09357a]"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-200" />
          <span>or</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <Link
          to="/register"
          className="btn-outline-royal w-full rounded-xl border-[1.5px] border-[#1c59b8] py-2.5 text-[15px] font-semibold text-[#1c59b8] hover:bg-[#eef4fe]"
        >
          <UserPlus className="h-4 w-4" />
          Create Account
        </Link>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600">
          <ShieldCheck className="h-4 w-4 text-[#052659]" />
          <span>Secure &bull; Reliable &bull; Trusted</span>
        </div>
      </div>

      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061a3c]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f0fc] text-[#08285e]">
                  <Lock className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-[#08285e]">Password Assistance</h3>
              </div>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close password assistance"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              For security, password resets are managed by your ASTU CMRMS System Administrator.
              Please contact the campus IT &amp; Facilities helpdesk to reset your account credentials,
              or update your password from <strong>My Profile</strong> once signed in.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="btn-primary rounded-xl px-4 py-2 text-xs"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
