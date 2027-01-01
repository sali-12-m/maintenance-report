import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck, ExternalLink } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, formatRelativeTime, getErrorMessage } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotifications();
  const toast = useToast();

  const [unreadOnly, setUnreadOnly] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const load = useCallback(() => {
    fetchNotifications(unreadOnly);
  }, [fetchNotifications, unreadOnly]);

  useEffect(() => {
    load();
  }, [load]);

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id);
      if (unreadOnly) {
        fetchNotifications(true);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      const res = await markAllAsRead();
      toast.success(
        res?.updatedCount
          ? `Marked ${res.updatedCount} notification(s) as read.`
          : 'All notifications marked as read.'
      );
      if (unreadOnly) {
        fetchNotifications(true);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay updated on request assignments, status transitions, and system alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setUnreadOnly(false)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                !unreadOnly ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly(true)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                unreadOnly ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
            </button>
          </div>

          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={markingAll || unreadCount === 0}
            className="btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4" />
            {markingAll ? 'Updating...' : 'Mark all read'}
          </button>
        </div>
      </div>

      {loading && notifications.length === 0 ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}
          description={
            unreadOnly
              ? 'You are all caught up!'
              : 'Notifications will appear here when your requests are updated or assigned.'
          }
        />
      ) : (
        <div className="card divide-y divide-slate-200 overflow-hidden">
          {notifications.map((item) => (
            <div
              key={item.notificationId}
              className={`flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                !item.isRead ? 'bg-indigo-50/40' : 'bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    item.isRead ? 'bg-slate-200' : 'bg-indigo-600'
                  }`}
                />
                <div>
                  <p
                    className={`text-sm ${
                      item.isRead ? 'text-slate-700' : 'font-semibold text-slate-900'
                    }`}
                  >
                    {item.message}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span title={formatDateTime(item.createdAt)}>
                      {formatRelativeTime(item.createdAt)}
                    </span>
                    {item.requestTitle && (
                      <span className="text-slate-400">
                        Request: {item.requestTitle}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 pl-5 sm:pl-0">
                {item.requestId && (
                  <Link
                    to={`/requests/${item.requestId}`}
                    onClick={() => {
                      if (!item.isRead) handleMarkRead(item.notificationId);
                    }}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Request
                  </Link>
                )}
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item.notificationId)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                    title="Mark as read"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
