import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Bell, Menu, Plus } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { ROLES, ROLE_LABELS } from '../../utils/constants';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const toast = useToast();
  const navigate = useNavigate();

  const canSubmit =
    user && (user.role === ROLES.STUDENT || user.role === ROLES.STAFF);

  const initials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleLogout = async () => {
    try {
      await logout();
      toast.info('You have been signed out.');
      navigate('/login', { replace: true });
    } catch {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f3f7fd]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#08285e] hover:bg-[#e8f0fc] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="rounded-md bg-[#08285e] px-2 py-0.5 text-[10px] font-bold tracking-wider text-white">
                ASTU
              </span>
              <p className="text-xs font-semibold tracking-wide text-slate-500">
                Campus Maintenance Request Management System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {canSubmit && (
              <Link to="/requests/new" className="btn-primary px-3 py-2 text-xs sm:text-sm">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">New Request</span>
                <span className="sm:hidden">Report</span>
              </Link>
            )}

            <Link
              to="/notifications"
              className="relative rounded-lg border border-slate-200 bg-white p-2 text-[#08285e] transition-colors hover:border-[#1d5bbf]/40 hover:bg-[#f0f5fc]"
              aria-label="View notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[1.125rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {user && (
              <Link
                to="/profile"
                className="hidden items-center gap-2.5 rounded-lg border border-slate-200/90 bg-white py-1.5 pl-1.5 pr-3 transition-colors hover:border-[#1d5bbf]/40 hover:bg-[#f0f5fc] md:flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#08285e] text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="text-left leading-tight">
                  <span className="block max-w-[120px] truncate text-xs font-semibold text-[#08285e]">
                    {user.fullName}
                  </span>
                  <span className="block text-[10px] font-medium text-slate-500">
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                </span>
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
