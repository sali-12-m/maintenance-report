import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, UserCheck, UserX, Users, X } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES, ROLE_LABELS } from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';
import RoleBadge from '../../components/common/RoleBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';

function UserFormModal({ open, initialUser, currentAdminId, onSubmit, onClose }) {
  const isEditing = Boolean(initialUser);
  const isSelf = initialUser?.userId === currentAdminId;

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'STUDENT',
    isActive: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialUser) {
      setForm({
        fullName: initialUser.fullName || '',
        email: initialUser.email || '',
        password: '',
        phone: initialUser.phone || '',
        role: initialUser.role || 'STUDENT',
        isActive: Boolean(initialUser.isActive),
      });
    } else {
      setForm({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        role: 'MAINTENANCE',
        isActive: true,
      });
    }
  }, [open, initialUser]);

  if (!open) return null;

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!isEditing) {
      if (!form.email.trim()) {
        setError('Email address is required.');
        return;
      }
      if (form.password.length < 8 || form.password.length > 128) {
        setError('Password must be between 8 and 128 characters.');
        return;
      }
    }

    setSubmitting(true);
    try {
      await onSubmit({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim(),
        role: form.role,
        isActive: form.isActive,
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEditing ? `Edit User — ${initialUser.fullName}` : 'Create New User'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <ErrorAlert message={error} />

          <div>
            <label htmlFor="u-name" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="u-name"
              type="text"
              maxLength={120}
              value={form.fullName}
              onChange={handleChange('fullName')}
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="u-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email Address {!isEditing && <span className="text-rose-500">*</span>}
            </label>
            <input
              id="u-email"
              type="email"
              maxLength={150}
              value={form.email}
              onChange={handleChange('email')}
              disabled={isEditing}
              className="input-field"
              required={!isEditing}
            />
          </div>

          {!isEditing && (
            <div>
              <label htmlFor="u-pass" className="mb-1.5 block text-sm font-medium text-slate-700">
                Initial Password <span className="text-rose-500">*</span>
              </label>
              <input
                id="u-pass"
                type="password"
                minLength={8}
                maxLength={128}
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Minimum 8 characters"
                className="input-field"
                required
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="u-phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="u-phone"
                type="tel"
                maxLength={20}
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="Optional"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="u-role" className="mb-1.5 block text-sm font-medium text-slate-700">
                Role <span className="text-rose-500">*</span>
              </label>
              <select
                id="u-role"
                value={form.role}
                onChange={handleChange('role')}
                disabled={isSelf}
                className="input-field"
              >
                {Object.values(ROLES).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={handleChange('isActive')}
              disabled={isSelf}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Account is active</span>
          </label>
          {isSelf && (
            <p className="text-xs text-slate-400">
              You cannot demote or deactivate your own administrator account.
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [togglingUser, setTogglingUser] = useState(null);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminApi.listUsers({
        role: roleFilter,
        active: activeFilter,
        search: debouncedSearch,
      });
      setUsers(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [roleFilter, activeFilter, debouncedSearch]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleSaveUser = async (payload) => {
    if (editingUser) {
      await adminApi.updateUser(editingUser.userId, payload);
      toast.success(`Updated user ${payload.fullName}.`);
    } else {
      await adminApi.createUser(payload);
      toast.success(`Created account for ${payload.fullName}.`);
    }
    loadUsers();
  };

  const handleConfirmToggle = async () => {
    if (!togglingUser) return;
    setToggling(true);
    const nextActive = !togglingUser.isActive;
    try {
      await adminApi.setUserActiveStatus(togglingUser.userId, nextActive);
      toast.success(
        `${togglingUser.fullName} is now ${nextActive ? 'active' : 'deactivated'}.`
      );
      setTogglingUser(null);
      loadUsers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">User Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create maintenance technicians, staff, students, and administrators, or manage account status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setModalOpen(true);
          }}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="user-search" className="mb-1 block text-xs font-medium text-slate-600">
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="user-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name or email..."
                className="input-field pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="user-role" className="mb-1 block text-xs font-medium text-slate-600">
              Role
            </label>
            <select
              id="user-role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Roles</option>
              {Object.values(ROLES).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="user-active" className="mb-1 block text-xs font-medium text-slate-600">
              Status
            </label>
            <select
              id="user-active"
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Accounts</option>
              <option value="true">Active Only</option>
              <option value="false">Deactivated Only</option>
            </select>
          </div>
        </div>
      </div>

      <ErrorAlert message={error} onRetry={loadUsers} />

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try adjusting your search or role filters."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Phone</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {users.map((u) => {
                  const isSelf = u.userId === currentUser?.userId;
                  return (
                    <tr key={u.userId} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">
                          {u.fullName}{' '}
                          {isSelf && (
                            <span className="ml-1 text-xs font-normal text-indigo-600">(You)</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {u.phone || '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                              : 'bg-slate-100 text-slate-600 ring-slate-500/20'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser(u);
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                            title="Edit user"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => setTogglingUser(u)}
                              className={`rounded-lg p-1.5 ${
                                u.isActive
                                  ? 'text-slate-500 hover:bg-rose-50 hover:text-rose-600'
                                  : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'
                              }`}
                              title={u.isActive ? 'Deactivate user' : 'Activate user'}
                            >
                              {u.isActive ? (
                                <UserX className="h-4 w-4" />
                              ) : (
                                <UserCheck className="h-4 w-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <UserFormModal
        open={modalOpen}
        initialUser={editingUser}
        currentAdminId={currentUser?.userId}
        onSubmit={handleSaveUser}
        onClose={() => {
          setModalOpen(false);
          setEditingUser(null);
        }}
      />

      <ConfirmModal
        open={Boolean(togglingUser)}
        title={
          togglingUser?.isActive
            ? `Deactivate ${togglingUser?.fullName}?`
            : `Activate ${togglingUser?.fullName}?`
        }
        description={
          togglingUser?.isActive
            ? 'Deactivated users will no longer be able to sign in or access their session.'
            : 'This user will regain access to sign in with their role permissions.'
        }
        confirmLabel={togglingUser?.isActive ? 'Deactivate' : 'Activate'}
        variant={togglingUser?.isActive ? 'danger' : 'primary'}
        loading={toggling}
        onConfirm={handleConfirmToggle}
        onCancel={() => setTogglingUser(null)}
      />
    </div>
  );
}
