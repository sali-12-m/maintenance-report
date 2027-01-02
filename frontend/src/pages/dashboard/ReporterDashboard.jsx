import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
  Wrench,
} from 'lucide-react';
import { requestApi } from '../../api/requestApi';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatDate, formatRelativeTime, getErrorMessage } from '../../utils/formatters';
import { ROLES, ROLE_LABELS } from '../../utils/constants';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';

export default function ReporterDashboard() {
  const { user } = useAuth();
  const { notifications, unreadCount } = useNotifications();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await requestApi.listRequests();
      setRequests(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
  const activeCount = requests.filter(
    (r) => r.status === 'ASSIGNED' || r.status === 'IN_PROGRESS'
  ).length;
  const resolvedCount = requests.filter((r) => r.status === 'RESOLVED').length;

  const recentRequests = requests.slice(0, 5);
  const recentNotifications = notifications.slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`ASTU ${ROLE_LABELS[user.role]} Portal`}
        title={`Welcome back, ${user.fullName}`}
        subtitle="Submit and track your campus maintenance requests."
        actions={
          user.role !== ROLES.STUDENT ? (
            <Link to="/requests/new" className="btn-primary">
              <Plus className="h-4 w-4" />
              Submit New Request
            </Link>
          ) : null
        }
      />

      <ErrorAlert message={error} onRetry={loadData} />

      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Submitted"
              value={totalCount}
              subtitle="All your maintenance requests"
              icon={ClipboardList}
              tone="navy"
            />
            <StatCard
              title="Pending Review"
              value={pendingCount}
              subtitle="Awaiting technician assignment"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              title="In Progress"
              value={activeCount}
              subtitle="Assigned or actively worked on"
              icon={Wrench}
              tone="sky"
            />
            <StatCard
              title="Resolved"
              value={resolvedCount}
              subtitle="Completed maintenance issues"
              icon={CheckCircle2}
              tone="emerald"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                  <h2 className="text-base font-semibold text-[#08285e]">Recent Requests</h2>
                  <Link
                    to="/requests"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d5bbf] hover:text-[#08285e]"
                  >
                    View all <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {recentRequests.length === 0 ? (
                  <div className="p-6">
                    <EmptyState
                      title="No maintenance requests yet"
                      description="Submit your first request when you spot an electrical, plumbing, furniture, or classroom issue."
                      action={
                        user.role !== ROLES.STUDENT ? (
                          <Link to="/requests/new" className="btn-primary">
                            <Plus className="h-4 w-4" /> Submit Request
                          </Link>
                        ) : null
                      }
                    />
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {recentRequests.map((req) => (
                      <Link
                        key={req.requestId}
                        to={`/requests/${req.requestId}`}
                        className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-[#f4f7fc] sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#08285e]">
                            #{req.requestId} — {req.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {req.categoryName} &bull; {req.location} &bull; {formatDate(req.createdAt)}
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
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-[#08285e]">Notifications</h2>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-[#e8f0fc] px-2 py-0.5 text-xs font-semibold text-[#08285e]">
                        {unreadCount} unread
                      </span>
                    )}
                  </div>
                  <Link
                    to="/notifications"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d5bbf] hover:text-[#08285e]"
                  >
                    Inbox <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {recentNotifications.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <Bell className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-sm text-slate-500">No notifications yet.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {recentNotifications.map((item) => (
                      <Link
                        key={item.notificationId}
                        to={item.requestId ? `/requests/${item.requestId}` : '/notifications'}
                        className={`block px-5 py-3.5 transition-colors hover:bg-[#f4f7fc] ${
                          !item.isRead ? 'bg-[#eff5ff]/70' : ''
                        }`}
                      >
                        <p className="text-xs font-medium text-slate-800">{item.message}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatRelativeTime(item.createdAt)}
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
