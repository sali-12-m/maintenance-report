import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Wrench,
} from 'lucide-react';
import { maintenanceApi } from '../../api/maintenanceApi';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatRelativeTime, getErrorMessage } from '../../utils/formatters';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function MaintenanceDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [reqList, histList] = await Promise.all([
        maintenanceApi.listAssignedRequests(),
        maintenanceApi.getAssignedHistory(),
      ]);
      setRequests(reqList);
      setHistory(histList);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const assignedCount = requests.filter((r) => r.status === 'ASSIGNED').length;
  const inProgressCount = requests.filter((r) => r.status === 'IN_PROGRESS').length;
  const resolvedCount = requests.filter((r) => r.status === 'RESOLVED').length;
  const urgentActiveCount = requests.filter(
    (r) =>
      (r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS') &&
      (r.priority === 'URGENT' || r.priority === 'HIGH')
  ).length;

  const activeQueue = requests
    .filter((r) => r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS')
    .slice(0, 6);
  const recentHistory = history.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Technician Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome, {user.fullName}. Manage your assigned campus repair jobs and update progress.
          </p>
        </div>
        <Link to="/requests" className="btn-primary self-start sm:self-auto">
          <ClipboardList className="h-4 w-4" />
          View All Assigned Tasks
        </Link>
      </div>

      <ErrorAlert message={error} onRetry={loadData} />

      {loading ? (
        <LoadingSpinner label="Loading technician dashboard..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Awaiting Start"
              value={assignedCount}
              subtitle="Ready to start work"
              icon={Clock}
              tone="sky"
            />
            <StatCard
              title="In Progress"
              value={inProgressCount}
              subtitle="Currently active repairs"
              icon={Wrench}
              tone="indigo"
            />
            <StatCard
              title="High / Urgent Active"
              value={urgentActiveCount}
              subtitle="Priority attention required"
              icon={AlertTriangle}
              tone="rose"
            />
            <StatCard
              title="Resolved"
              value={resolvedCount}
              subtitle="Completed assignments"
              icon={CheckCircle2}
              tone="emerald"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <h2 className="text-base font-semibold text-slate-900">Active Work Queue</h2>
                  <Link
                    to="/requests"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    All tasks <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {activeQueue.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      icon={Wrench}
                      title="No active jobs in your queue"
                      description="You have no assigned or in-progress maintenance requests right now."
                    />
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {activeQueue.map((req) => (
                      <Link
                        key={req.requestId}
                        to={`/requests/${req.requestId}`}
                        className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            #{req.requestId} — {req.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {req.categoryName} &bull; {req.location} &bull; Assigned {formatDate(req.updatedAt)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <PriorityBadge priority={req.priority} />
                          <StatusBadge status={req.status} />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <h2 className="text-base font-semibold text-slate-900">Recent Status History</h2>
                  <Link
                    to="/maintenance/history"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Full log <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {recentHistory.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-slate-500">
                    No activity recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {recentHistory.map((item) => (
                      <Link
                        key={item.historyId}
                        to={`/requests/${item.requestId}`}
                        className="block px-5 py-3.5 transition-colors hover:bg-slate-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-indigo-600">
                            Request #{item.requestId}
                          </span>
                          <StatusBadge status={item.newStatus} />
                        </div>
                        {item.remarks && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-600">{item.remarks}</p>
                        )}
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatRelativeTime(item.changedAt)}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
