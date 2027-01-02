import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';
import ErrorAlert from '../../components/common/ErrorAlert';
import AuthShell from '../../components/auth/AuthShell';

export default function RegisterPage() {
  const { isAuthenticated, loading, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'STUDENT',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!form.email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (form.phone.trim() && !/^[0-9+()\-\s]{5,20}$/.test(form.phone.trim())) {
      setError(
        'Phone number must be 5 to 20 characters and contain only digits, spaces, +, -, or parentheses.'
      );
      return;
    }
    if (form.password.length < 8 || form.password.length > 128) {
      setError('Password must be between 8 and 128 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || null,
        role: form.role,
      });
      toast.success(result.message);
      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: 'Account registered successfully! Please sign in.',
          prefillEmail: form.email.trim().toLowerCase(),
        },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell cardMaxWidth="max-w-[520px]">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-13 w-13 items-center justify-center rounded-full bg-[#e8f0fc] p-3 text-[#0c357a] ring-4 ring-[#f3f7fd]">
          <UserPlus className="h-6 w-6" />
        </div>
        <h2 className="mt-3.5 text-2xl font-bold tracking-tight text-[#08285e]">
          Create Account
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Register as a Student or Staff member to submit &amp; track requests
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <ErrorAlert message={error} />

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
            Account Type <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                value: 'STUDENT',
                label: 'Student',
                desc: 'Dorm & classroom issues',
                icon: GraduationCap,
              },
              {
                value: 'STAFF',
                label: 'Staff',
                desc: 'Office & facility issues',
                icon: Briefcase,
              },
            ].map((option) => {
              const Icon = option.icon;
              const selected = form.role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, role: option.value }))}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    selected
                      ? 'border-[#1d5bbf] bg-[#eef4fd] ring-1 ring-[#1d5bbf]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      selected
                        ? 'bg-[#08285e] text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#08285e]">{option.label}</p>
                    <p className="mt-0.5 text-[11px] leading-tight text-slate-500">
                      {option.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">
            Maintenance technicians and administrators are provisioned by system administrators.
          </p>
        </div>

        <div>
          <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-slate-700">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="reg-name"
              type="text"
              maxLength={120}
              value={form.fullName}
              onChange={handleChange('fullName')}
              placeholder="Jane Doe"
              className="input-field rounded-xl py-2.5 pl-10"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-slate-700">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-email"
                type="email"
                maxLength={150}
                value={form.email}
                onChange={handleChange('email')}
                placeholder="jane@campus.edu"
                className="input-field rounded-xl py-2.5 pl-10"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="mb-1 block text-xs font-semibold text-slate-700">
              Phone Number <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-phone"
                type="tel"
                maxLength={20}
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="+251912335411"
                className="input-field rounded-xl py-2.5 pl-10"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="mb-1 block text-xs font-semibold text-slate-700">
              Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                maxLength={128}
                value={form.password}
                onChange={handleChange('password')}
                placeholder="At least 8 characters"
                className="input-field rounded-xl py-2.5 pl-10 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-[#08285e]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reg-confirm" className="mb-1 block text-xs font-semibold text-slate-700">
              Confirm Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                maxLength={128}
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                placeholder="Repeat password"
                className="input-field rounded-xl py-2.5 pl-10"
                required
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full rounded-xl py-2.5 text-sm shadow-[0_6px_16px_rgba(8,40,94,0.22)]"
        >
          <UserPlus className="h-4 w-4" />
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        <span>or</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <Link
        to="/login"
        className="btn-outline-royal w-full rounded-xl py-2.5 text-sm"
      >
        <LogIn className="h-4 w-4" />
        Sign In to Existing Account
      </Link>

      <div className="mt-5 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500">
        <ShieldCheck className="h-4 w-4 text-[#0c357a]" />
        <span>Secure &bull; Reliable &bull; Trusted</span>
      </div>
    </AuthShell>
  );
}
