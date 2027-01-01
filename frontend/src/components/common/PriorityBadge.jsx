import { PRIORITY_LABELS, PRIORITY_STYLES } from '../../utils/constants';

export default function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  const label = PRIORITY_LABELS[priority] || priority || 'Unknown';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  );
}
