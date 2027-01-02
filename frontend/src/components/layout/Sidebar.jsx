import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Bell,
  UserCircle,
  Users,
  FolderKanban,
  History,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ROLES, ROLE_LABELS } from '../../utils/constants';
import { AstuLogo } from '../common/AstuBrand';

export default function Sidebar({ open, onClose, onLogout }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  if (!user) return null;

  const isReporter = user.role === ROLES.STUDENT || user.role === ROLES.STAFF;
  const isMaintenance = user.role === ROLES.MAINTENANCE;
  const isAdmin = user.role === ROLES.ADMIN;

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    {
      to: '/requests',
      label: isAdmin ? 'All Requests' : isMaintenance ? 'Assigned Tasks' : 'My Requests',
      icon: ClipboardList,
    },
    ...(isReporter
      ? [{ to: '/requests/new', label: 'Submit Request', icon: PlusCircle }]
      : []),
    ...(isMaintenance
      ? [{ to: '/maintenance/history', label: 'Work History', icon: History }]
      : []),
    ...(isAdmin
      ? [
          { to: '/admin/users', label: 'Manage Users', icon: Users },
          { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
        ]
      : []),
    {
      to: '/notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  const linkClass = ({ isActive }) =>
    `group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-white text-[#08285e] shadow-sm font-semibold'
        : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-[#041636]/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gradient-to-b from-[#061f4a] via-[#08285e] to-[#0a2f6e] text-white shadow-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-3">
            <AstuLogo className="h-10 w-10 drop-shadow-[0_2px_8px_rgba(0,0,0,0.3)]" />
            <div className="min-w-0">
              <span className="block text-sm font-extrabold tracking-wide text-white">
                ASTU
              </span>
              <span className="block truncate text-[11px] font-medium text-blue-200/85">
                CMRMS Portal
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/requests'}
                onClick={onClose}
                className={linkClass}
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#1d5bbf]'
                            : 'text-blue-200/80 group-hover:text-white'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge != null && (
                      <span
                        className={`inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? 'bg-[#08285e] text-white'
                            : 'bg-[#2f7bf6] text-white'
                        }`}
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
              <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-100">
                {ROLE_LABELS[user.role] || user.role}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-blue-200/80">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-blue-50 transition-colors hover:border-rose-300/40 hover:bg-rose-500/20 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
