import { ROLE_LABELS, ROLE_STYLES } from '../../utils/constants';

export default function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  const label = ROLE_LABELS[role] || role || 'Unknown';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  );
}
