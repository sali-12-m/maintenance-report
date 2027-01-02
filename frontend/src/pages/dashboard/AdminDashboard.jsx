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
import PageHeader from '../../components/common/PageHeader';
import {
  DonutChartCard,
  HorizontalBarCard,
  RoleDistributionCard,
} from '../../components/dashboard/AdminAnalytics';

const STATUS_CHART_COLORS = {
  PENDING: '#f59e0b',
  ASSIGNED: '#0ea5e9',
  IN_PROGRESS: '#1d5bbf',
  RESOLVED: '#10b981',
  REJECTED: '#f43f5e',
};

const PRIORITY_CHART_COLORS = {
  LOW: '#94a3b8',
  MEDIUM: '#3b82f6',
  HIGH: '#f97316',
  URGENT: '#f43f5e',
};

const ROLE_CHART_COLORS = {
  STUDENT: '#0ea5e9',
  STAFF: '#14b8a6',
};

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
    key,
    label: STATUS_LABELS[key],
    count: stats?.requestsByStatus?.[key] ?? 0,
    color: STATUS_CHART_COLORS[key],
  }));

  const priorityItems = PRIORITIES.map((key) => ({
    key,
    label: PRIORITY_LABELS[key],
    count: stats?.requestsByPriority?.[key] ?? 0,
    color: PRIORITY_CHART_COLORS[key],
  }));

  const categoryItems = Object.entries(stats?.requestsByCategory || {}).map(([label, count]) => ({
    key: label,
    label,
    count,
  }));

  const roleItems = [ROLES.STUDENT, ROLES.STAFF].map((key) => ({
    key,
    label: ROLE_LABELS[key],
    count: stats?.requestsByRole?.[key] ?? 0,
    color: ROLE_CHART_COLORS[key],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="ASTU Administration"
        title="Administrator Overview"
        subtitle="System-wide maintenance analytics, triage queue, and personnel metrics."
        actions={
          <>
            <Link to="/requests" className="btn-secondary">
              Manage Requests
            </Link>
            <Link to="/admin/users" className="btn-primary">
              Manage Users
            </Link>
          </>
        }
      />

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
              tone="navy"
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

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <DonutChartCard
              title="Requests by Status"
              subtitle="Current workflow breakdown"
              items={statusItems}
              total={stats.totalRequests}
              centerLabel="Requests"
            />
            <HorizontalBarCard
              title="Requests by Category"
              subtitle="Volume across maintenance categories"
              items={categoryItems}
              total={stats.totalRequests}
              barColor="#1d5bbf"
            />
            <RoleDistributionCard
              title="Requests by Role"
              subtitle="Submitted by Students and Staff"
              items={roleItems}
            />
            <DonutChartCard
              title="Requests by Priority"
              subtitle="Urgency level distribution"
              items={priorityItems}
              total={stats.totalRequests}
              centerLabel="Priority"
              compact
            />
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-[#08285e]">
                  Unassigned Pending Requests
                </h2>
                <p className="text-xs text-slate-500">
                  Open a request to assign a maintenance technician or update priority.
                </p>
              </div>
              <Link
                to="/requests?status=PENDING"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d5bbf] hover:text-[#08285e]"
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
                    className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-[#f4f7fc] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#08285e]">
                        #{req.requestId} — {req.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Reported by {req.reporterName} &bull; {req.categoryName} &bull; {req.location} &bull;{' '}
                        {formatDate(req.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <PriorityBadge priority={req.priority} />
                      <span className="rounded-lg bg-[#e8f0fc] px-2.5 py-1 text-xs font-semibold text-[#08285e]">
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
