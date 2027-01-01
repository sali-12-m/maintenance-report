export const ROLES = {
  STUDENT: 'STUDENT',
  STAFF: 'STAFF',
  MAINTENANCE: 'MAINTENANCE',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  STUDENT: 'Student',
  STAFF: 'Staff',
  MAINTENANCE: 'Maintenance',
  ADMIN: 'Administrator',
};

export const ROLE_STYLES = {
  STUDENT: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  STAFF: 'bg-teal-50 text-teal-700 ring-teal-600/20',
  MAINTENANCE: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  ADMIN: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
};

export const REQUEST_STATUSES = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'];

export const STATUS_LABELS = {
  PENDING: 'Pending',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

export const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  ASSIGNED: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  RESOLVED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  REJECTED: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export const PRIORITY_STYLES = {
  LOW: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  MEDIUM: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  HIGH: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  URGENT: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};
