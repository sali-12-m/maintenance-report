import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Wrench } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';
import ErrorAlert from '../../components/common/ErrorAlert';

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
      setError('Phone number must be 5 to 20 characters and contain only digits, spaces, +, -, or parentheses.');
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
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-lg">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <Wrench className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Create your CMRMS account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Register as a Student or Staff member to submit and track maintenance requests
          </p>
        </div>

        <div className="card mt-8 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <ErrorAlert message={error} />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Account Type <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'STUDENT', label: 'Student', desc: 'Report dorm & classroom issues' },
                  { value: 'STAFF', label: 'Staff', desc: 'Report office & facility issues' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, role: option.value }))}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      form.role === option.value
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{option.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{option.desc}</p>
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                Maintenance technicians and administrators are provisioned by system administrators.
              </p>
            </div>

            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                maxLength={120}
                value={form.fullName}
                onChange={handleChange('fullName')}
                placeholder="Jane Doe"
                className="input-field"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  maxLength={150}
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="jane@campus.edu"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Phone Number <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  maxLength={20}
                  value={form.phone}
                  onChange={handleChange('phone')}
                  placeholder="+1 (555) 234-5678"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    minLength={8}
                    maxLength={128}
                    value={form.password}
                    onChange={handleChange('password')}
                    placeholder="At least 8 characters"
                    className="input-field pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  maxLength={128}
                  value={form.confirmPassword}
                  onChange={handleChange('confirmPassword')}
                  placeholder="Repeat password"
                  className="input-field"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-2 w-full py-2.5"
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
