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
  Wrench,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ROLES } from '../../utils/constants';
import RoleBadge from '../common/RoleBadge';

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
    ...(isReporter || isAdmin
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
    `flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">CMRMS</span>
              <span className="block text-[11px] font-medium text-slate-500">Campus Maintenance</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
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
                <span className="flex items-center gap-3">
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge != null && (
                  <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-indigo-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
              <RoleBadge role={user.role} />
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
