import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ClipboardList,
  Users,
  Wrench,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { requestApi } from '../../api/requestApi';
import {
  PRIORITIES,
  PRIORITY_LABELS,
  REQUEST_STATUSES,
  ROLES,
  ROLE_LABELS,
  STATUS_LABELS,
} from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';
import StatCard from '../../components/common/StatCard';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';

function BreakdownBars({ title, items, total, colorClass = 'bg-indigo-600' }) {
  return (
    <div className="card p-5">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.map(({ label, count }) => {
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          return (
            <div key={label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">{label}</span>
                <span className="font-semibold text-slate-900">
                  {count} <span className="font-normal text-slate-400">({pct}%)</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${colorClass}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingQueue, setPendingQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashboardStats, pendingRequests] = await Promise.all([
        adminApi.getDashboardStats(),
        requestApi.listRequests({ status: 'PENDING' }),
      ]);
      setStats(dashboardStats);
      setPendingQueue(pendingRequests.filter((r) => r.assignedTo == null).slice(0, 6));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const statusItems = REQUEST_STATUSES.map((key) => ({
    label: STATUS_LABELS[key],
    count: stats?.requestsByStatus?.[key] ?? 0,
  }));

  const priorityItems = PRIORITIES.map((key) => ({
    label: PRIORITY_LABELS[key],
    count: stats?.requestsByPriority?.[key] ?? 0,
  }));

  const categoryItems = Object.entries(stats?.requestsByCategory || {}).map(([label, count]) => ({
    label,
    count,
  }));

  const roleItems = Object.values(ROLES).map((key) => ({
    label: ROLE_LABELS[key],
    count: stats?.usersByRole?.[key] ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Administrator Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            System-wide maintenance analytics, triage queue, and user metrics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/requests" className="btn-secondary">
            Manage Requests
          </Link>
          <Link to="/admin/users" className="btn-primary">
            Manage Users
          </Link>
        </div>
      </div>

      <ErrorAlert message={error} onRetry={loadData} />

      {loading || !stats ? (
        <LoadingSpinner label="Loading system statistics..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Requests"
              value={stats.totalRequests}
              subtitle="Across all campus categories"
              icon={ClipboardList}
              tone="indigo"
            />
            <StatCard
              title="Unassigned Pending"
              value={stats.unassignedPendingRequests}
              subtitle="Awaiting technician assignment"
              icon={AlertCircle}
              tone="amber"
            />
            <StatCard
              title="Active Users"
              value={`${stats.activeUsers} / ${stats.totalUsers}`}
              subtitle="Active registered accounts"
              icon={Users}
              tone="sky"
            />
            <StatCard
              title="Active Technicians"
              value={stats.activeMaintenanceStaff}
              subtitle="Available maintenance staff"
              icon={Wrench}
              tone="emerald"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <BreakdownBars
              title="Requests by Status"
              items={statusItems}
              total={stats.totalRequests}
              colorClass="bg-indigo-600"
            />
            <BreakdownBars
              title="Requests by Priority"
              items={priorityItems}
              total={stats.totalRequests}
              colorClass="bg-amber-500"
            />
            <BreakdownBars
              title="Requests by Category"
              items={categoryItems}
              total={stats.totalRequests}
              colorClass="bg-sky-600"
            />
            <BreakdownBars
              title="Users by Role"
              items={roleItems}
              total={stats.totalUsers}
              colorClass="bg-emerald-600"
            />
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Unassigned Pending Requests
                </h2>
                <p className="text-xs text-slate-500">
                  Open a request to assign a maintenance technician or update priority.
                </p>
              </div>
              <Link
                to="/requests?status=PENDING"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all pending <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {pendingQueue.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                All pending requests have been triaged.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {pendingQueue.map((req) => (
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
                        Reported by {req.reporterName} &bull; {req.categoryName} &bull; {req.location} &bull;{' '}
                        {formatDate(req.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <PriorityBadge priority={req.priority} />
                      <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                        Assign
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
