import { Link } from 'react-router-dom';
import { Calendar, Eye, MapPin, Pencil, Trash2, UserCheck } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import { formatDate } from '../../utils/formatters';

export default function RequestTable({
  requests = [],
  currentUserId,
  showReporter = false,
  showAssignee = true,
  onEdit,
  onDelete,
}) {
  return (
    <div className="card overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-[#f4f7fc] text-xs font-semibold uppercase tracking-wider text-[#08285e]/75">
            <tr>
              <th className="px-4 py-3.5">Request</th>
              <th className="px-4 py-3.5">Category</th>
              {showReporter && <th className="px-4 py-3.5">Reporter</th>}
              {showAssignee && <th className="px-4 py-3.5">Assigned To</th>}
              <th className="px-4 py-3.5">Priority</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Created</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {requests.map((req) => {
              const isOwner = req.reporterId === currentUserId;
              const canEdit = isOwner && req.status === 'PENDING' && Boolean(onEdit);
              const canDelete =
                isOwner && req.status === 'PENDING' && req.assignedTo == null && Boolean(onDelete);

              return (
                <tr key={req.requestId} className="transition-colors hover:bg-[#f4f7fc]/70">
                  <td className="px-4 py-3.5">
                    <Link
                      to={`/requests/${req.requestId}`}
                      className="font-semibold text-[#08285e] hover:text-[#1d5bbf]"
                    >
                      #{req.requestId} — {req.title}
                    </Link>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate max-w-[260px]">{req.location}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                    {req.categoryName}
                  </td>
                  {showReporter && (
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-800">{req.reporterName}</div>
                      <div className="text-xs text-slate-500">{req.reporterEmail}</div>
                    </td>
                  )}
                  {showAssignee && (
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {req.assignedToName ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-800">
                          <UserCheck className="h-3.5 w-3.5 text-[#1d5bbf]" />
                          {req.assignedToName}
                        </span>
                      ) : (
                        <span className="text-xs italic text-slate-400">Unassigned</span>
                      )}
                    </td>
                  )}
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <PriorityBadge priority={req.priority} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                    {formatDate(req.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        to={`/requests/${req.requestId}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-[#e8f0fc] hover:text-[#08285e]"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(req)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600"
                          title="Edit pending request"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(req)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Cancel/Delete pending unassigned request"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-slate-200 md:hidden">
        {requests.map((req) => {
          const isOwner = req.reporterId === currentUserId;
          const canEdit = isOwner && req.status === 'PENDING' && Boolean(onEdit);
          const canDelete =
            isOwner && req.status === 'PENDING' && req.assignedTo == null && Boolean(onDelete);

          return (
            <div key={req.requestId} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    to={`/requests/${req.requestId}`}
                    className="text-sm font-semibold text-[#08285e] hover:text-[#1d5bbf]"
                  >
                    #{req.requestId} — {req.title}
                  </Link>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {req.location}
                  </p>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <PriorityBadge priority={req.priority} />
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium">
                  {req.categoryName}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Calendar className="h-3 w-3" />
                  {formatDate(req.createdAt)}
                </span>
              </div>

              {(showReporter || (showAssignee && req.assignedToName)) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  {showReporter && <span>Reporter: {req.reporterName}</span>}
                  {showAssignee && (
                    <span>Assigned: {req.assignedToName || 'Unassigned'}</span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <Link
                  to={`/requests/${req.requestId}`}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Details
                </Link>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(req)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(req)}
                    className="btn-danger px-3 py-1.5 text-xs"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
