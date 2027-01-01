import { ArrowRight, Clock } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime } from '../../utils/formatters';
import { ROLE_LABELS } from '../../utils/constants';

export default function StatusTimeline({ history = [] }) {
  if (!history.length) {
    return (
      <p className="text-sm text-slate-500">No status history recorded yet.</p>
    );
  }

  return (
    <ol className="relative space-y-6 border-l border-slate-200 pl-6">
      {history.map((entry) => (
        <li key={entry.historyId} className="relative">
          <span className="absolute -left-[31px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-indigo-600 ring-2 ring-indigo-100" />
          <div className="flex flex-wrap items-center gap-2">
            {entry.oldStatus ? (
              <>
                <StatusBadge status={entry.oldStatus} />
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <StatusBadge status={entry.newStatus} />
              </>
            ) : (
              <StatusBadge status={entry.newStatus} />
            )}
            <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              {formatDateTime(entry.changedAt)}
            </span>
          </div>

          {entry.remarks && (
            <p className="mt-2 text-sm text-slate-700">{entry.remarks}</p>
          )}

          <p className="mt-1 text-xs text-slate-500">
            By{' '}
            <span className="font-medium text-slate-700">
              {entry.changedByName || 'System'}
            </span>
            {entry.changedByRole ? ` (${ROLE_LABELS[entry.changedByRole] || entry.changedByRole})` : ''}
          </p>
        </li>
      ))}
    </ol>
  );
}
