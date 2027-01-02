import { useCallback, useEffect, useState } from 'react';
import { KeyRound, Save, UserCircle } from 'lucide-react';
import { profileApi } from '../../api/profileApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../utils/constants';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';
import RoleBadge from '../../components/common/RoleBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import PageHeader from '../../components/common/PageHeader';

export default function ProfilePage() {
  const { updateUserState } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await profileApi.getProfile();
      setProfile(data);
      setFullName(data.fullName || '');
      setPhone(data.phone || '');
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveError('');

    if (!fullName.trim()) {
      setSaveError('Full name is required.');
      return;
    }
    if (phone.trim() && !/^[0-9+()\-\s]{5,20}$/.test(phone.trim())) {
      setSaveError(
        'Phone number must be 5 to 20 characters and contain only digits, spaces, +, -, or parentheses.'
      );
      return;
    }

    const changingPassword = newPassword.trim().length > 0;
    if (changingPassword) {
      if (!currentPassword) {
        setSaveError('Current password is required to set a new password.');
        return;
      }
      if (newPassword.length < 8 || newPassword.length > 128) {
        setSaveError('New password must be between 8 and 128 characters.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        setSaveError('New password and confirmation do not match.');
        return;
      }
    }

    setSaving(true);
    try {
      const updated = await profileApi.updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        currentPassword: changingPassword ? currentPassword : null,
        newPassword: changingPassword ? newPassword : null,
      });
      setProfile(updated);
      updateUserState(updated);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      toast.success('Profile updated successfully.');
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading profile..." />;
  }

  if (loadError || !profile) {
    return <ErrorAlert message={loadError || 'Unable to load profile.'} onRetry={loadProfile} />;
  }

  const isAdmin = profile.role === ROLES.ADMIN;
  const hideProfileDates = isAdmin || profile.role === ROLES.STUDENT;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Account Settings"
        title="My Profile"
        subtitle="Manage your contact details and account password."
      />

      <div className="card overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#08285e] via-[#1d5bbf] to-[#08285e]" />
        <div className="p-6">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f0fc] text-[#08285e]">
                <UserCircle className="h-7 w-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-[#08285e]">{profile.fullName}</h2>
                  <RoleBadge role={profile.role} />
                </div>
                <p className="text-sm text-slate-500">{profile.email}</p>
              </div>
            </div>
            {!hideProfileDates && (
              <div className="text-xs text-slate-500">
                <div>Member since: {formatDateTime(profile.createdAt)}</div>
                <div>Last updated: {formatDateTime(profile.updatedAt)}</div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <ErrorAlert message={saveError} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="prof-name"
                type="text"
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <div>
              <label htmlFor="prof-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={isAdmin ? '+251912335411' : '+1 (555) 234-5678'}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email Address</label>
              <input type="email" value={profile.email} disabled className="input-field" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Account Role</label>
              <input type="text" value={profile.role} disabled className="input-field" />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#1d5bbf]" />
              <h3 className="text-sm font-semibold text-[#08285e]">
                Change Password <span className="font-normal text-slate-400">(optional)</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="prof-curr-pass"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Current Password
                </label>
                <input
                  id="prof-curr-pass"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Required if changing"
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-new-pass"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  New Password
                </label>
                <input
                  id="prof-new-pass"
                  type="password"
                  minLength={8}
                  maxLength={128}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="input-field"
                />
              </div>

              <div>
                <label
                  htmlFor="prof-confirm-pass"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Confirm New Password
                </label>
                <input
                  id="prof-confirm-pass"
                  type="password"
                  minLength={8}
                  maxLength={128}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
