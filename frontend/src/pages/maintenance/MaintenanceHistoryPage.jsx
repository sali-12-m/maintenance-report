import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, History } from 'lucide-react';
import { maintenanceApi } from '../../api/maintenanceApi';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';
import { ROLE_LABELS } from '../../utils/constants';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function MaintenanceHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await maintenanceApi.getAssignedHistory();
      setHistory(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Assigned Work History
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Complete status audit trail for all maintenance requests assigned to you.
        </p>
      </div>

      <ErrorAlert message={error} onRetry={loadHistory} />

      {loading ? (
        <LoadingSpinner label="Loading status history..." />
      ) : history.length === 0 ? (
        <EmptyState
          icon={History}
          title="No history entries yet"
          description="Status changes on maintenance requests assigned to you will appear here."
        />
      ) : (
        <div className="card divide-y divide-slate-200 overflow-hidden">
          {history.map((item) => (
            <div
              key={item.historyId}
              className="flex flex-col gap-3 p-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/requests/${item.requestId}`}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Request #{item.requestId}
                  </Link>
                  {item.oldStatus && (
                    <>
                      <StatusBadge status={item.oldStatus} />
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </>
                  )}
                  <StatusBadge status={item.newStatus} />
                </div>

                {item.remarks && <p className="text-sm text-slate-700">{item.remarks}</p>}

                <p className="text-xs text-slate-500">
                  Updated by{' '}
                  <span className="font-medium text-slate-700">
                    {item.changedByName || 'System'}
                  </span>
                  {item.changedByRole
                    ? ` (${ROLE_LABELS[item.changedByRole] || item.changedByRole})`
                    : ''}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {formatDateTime(item.changedAt)}
                </span>
                <Link
                  to={`/requests/${item.requestId}`}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Open
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
