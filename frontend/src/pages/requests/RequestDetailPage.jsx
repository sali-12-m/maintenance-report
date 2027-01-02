import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Pencil,
  Play,
  Tag,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { requestApi } from '../../api/requestApi';
import { categoryApi } from '../../api/categoryApi';
import { adminApi } from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  PRIORITIES,
  PRIORITY_LABELS,
  REQUEST_STATUSES,
  ROLES,
  STATUS_LABELS,
} from '../../utils/constants';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import StatusTimeline from '../../components/requests/StatusTimeline';
import RequestFormModal from '../../components/requests/RequestFormModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const isAdmin = user?.role === ROLES.ADMIN;
  const isMaintenance = user?.role === ROLES.MAINTENANCE;

  const [request, setRequest] = useState(null);
  const [history, setHistory] = useState([]);
  const [categories, setCategories] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Owner edit/delete modals
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Admin action states
  const [assignTechId, setAssignTechId] = useState('');
  const [assignRemarks, setAssignRemarks] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [selectedPriority, setSelectedPriority] = useState('');
  const [updatingPriority, setUpdatingPriority] = useState(false);

  const [adminStatus, setAdminStatus] = useState('');
  const [adminResolutionNote, setAdminResolutionNote] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Maintenance technician action states
  const [techRemarks, setTechRemarks] = useState('');
  const [techResolutionNote, setTechResolutionNote] = useState('');
  const [techUpdating, setTechUpdating] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [reqData, histData] = await Promise.all([
        requestApi.getRequestById(id),
        requestApi.getRequestHistory(id),
      ]);
      setRequest(reqData);
      setHistory(histData);
      setSelectedPriority(reqData.priority || 'MEDIUM');
      setAssignTechId(reqData.assignedTo ? String(reqData.assignedTo) : '');
      setAdminStatus('');
      setAdminResolutionNote('');
      setAdminRemarks('');
      setTechRemarks('');
      setTechResolutionNote('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    let active = true;
    const loadAux = async () => {
      try {
        const cats = await categoryApi.listCategories(false);
        if (active) setCategories(cats);
        if (isAdmin) {
          const techs = await adminApi.listUsers({ role: 'MAINTENANCE', active: true });
          if (active) setTechnicians(techs);
        }
      } catch {
        // Aux failures handled gracefully
      }
    };
    loadAux();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const handleOwnerUpdate = async (payload) => {
    await requestApi.updateRequest(request.requestId, payload);
    toast.success('Maintenance request updated.');
    await loadDetail();
  };

  const handleOwnerDelete = async () => {
    setDeleting(true);
    try {
      await requestApi.deleteRequest(request.requestId);
      toast.success(`Request #${request.requestId} has been deleted.`);
      navigate('/requests', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  const handleAssignTechnician = async (e) => {
    e.preventDefault();
    if (!assignTechId) {
      toast.error('Please select a maintenance technician.');
      return;
    }
    setAssigning(true);
    try {
      await requestApi.assignTechnician(request.requestId, {
        assignedTo: Number(assignTechId),
        remarks: assignRemarks.trim(),
      });
      toast.success('Technician assigned successfully.');
      await loadDetail();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAssigning(false);
    }
  };

  const handleUpdatePriority = async (e) => {
    e.preventDefault();
    if (!selectedPriority || selectedPriority === request.priority) return;
    setUpdatingPriority(true);
    try {
      await requestApi.updatePriority(request.requestId, { priority: selectedPriority });
      toast.success(`Priority updated to ${PRIORITY_LABELS[selectedPriority]}.`);
      await loadDetail();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingPriority(false);
    }
  };

  const handleAdminStatusUpdate = async (e) => {
    e.preventDefault();
    if (!adminStatus) {
      toast.error('Select a new status.');
      return;
    }
    setUpdatingStatus(true);
    try {
      await requestApi.updateStatus(request.requestId, {
        status: adminStatus,
        resolutionNote: adminResolutionNote.trim() || null,
        remarks: adminRemarks.trim() || null,
      });
      toast.success(`Status updated to ${STATUS_LABELS[adminStatus]}.`);
      await loadDetail();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleTechTransition = async (targetStatus) => {
    if (targetStatus === 'RESOLVED' && !techResolutionNote.trim()) {
      toast.error('Please provide a resolution note before marking as resolved.');
      return;
    }
    setTechUpdating(true);
    try {
      await requestApi.updateStatus(request.requestId, {
        status: targetStatus,
        resolutionNote: targetStatus === 'RESOLVED' ? techResolutionNote.trim() : null,
        remarks: techRemarks.trim() || null,
      });
      toast.success(`Request status updated to ${STATUS_LABELS[targetStatus]}.`);
      await loadDetail();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setTechUpdating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading request details..." />;
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Link
          to="/requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#08285e]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Requests
        </Link>
        <ErrorAlert message={error || 'Request not found.'} onRetry={loadDetail} />
      </div>
    );
  }

  const isOwner = request.reporterId === user.userId;
  const canOwnerEdit = isOwner && request.status === 'PENDING';
  const canOwnerDelete = isOwner && request.status === 'PENDING' && request.assignedTo == null;
  const isAssignedTech = isMaintenance && request.assignedTo === user.userId;
  const canAdminAssign =
    isAdmin && request.status !== 'RESOLVED' && request.status !== 'REJECTED';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#08285e]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Requests
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#08285e]">
              #{request.requestId} — {request.title}
            </h1>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <Tag className="h-3 w-3" />
              {request.categoryName}
            </span>
          </div>
        </div>

        {(canOwnerEdit || canOwnerDelete) && (
          <div className="flex flex-wrap gap-2">
            {canOwnerEdit && (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="btn-secondary"
              >
                <Pencil className="h-4 w-4" />
                Edit Request
              </button>
            )}
            {canOwnerDelete && (
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="btn-danger"
              >
                <Trash2 className="h-4 w-4" />
                Cancel & Delete
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Details + Timeline */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h2 className="text-base font-semibold text-[#08285e]">Issue Details</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {request.description}
            </p>

            {request.resolutionNote && (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Resolution Note
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-emerald-900">
                  {request.resolutionNote}
                </p>
              </div>
            )}

            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Location</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">{request.location}</dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Reported By</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {request.reporterName}
                    <span className="block text-xs font-normal text-slate-500">
                      {request.reporterEmail}
                    </span>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Assigned Technician</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {request.assignedToName || (
                      <span className="italic text-slate-400">Not assigned yet</span>
                    )}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Timestamps</dt>
                  <dd className="mt-0.5 text-xs text-slate-700">
                    <div>Created: {formatDateTime(request.createdAt)}</div>
                    <div>Updated: {formatDateTime(request.updatedAt)}</div>
                    {request.resolvedAt && (
                      <div className="font-medium text-emerald-700">
                        Resolved: {formatDateTime(request.resolvedAt)}
                      </div>
                    )}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="card p-6">
            <h2 className="mb-5 text-base font-semibold text-[#08285e]">Status History</h2>
            <StatusTimeline history={history} />
          </div>
        </div>

        {/* Role Action Sidebar */}
        <div className="space-y-6">
          {/* Technician Actions */}
          {isAssignedTech && (
            <div className="card p-5">
              <h2 className="text-base font-semibold text-[#08285e]">Technician Actions</h2>
              {request.status === 'ASSIGNED' && (
                <div className="mt-4 space-y-3">
                  <p className="text-xs text-slate-600">
                    Mark this request as <strong>In Progress</strong> once you begin work.
                  </p>
                  <div>
                    <label htmlFor="tech-remarks" className="mb-1 block text-xs font-medium text-slate-700">
                      Remarks (optional)
                    </label>
                    <textarea
                      id="tech-remarks"
                      rows={2}
                      value={techRemarks}
                      onChange={(e) => setTechRemarks(e.target.value)}
                      placeholder="Initial inspection notes..."
                      className="input-field"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={techUpdating}
                    onClick={() => handleTechTransition('IN_PROGRESS')}
                    className="btn-primary w-full"
                  >
                    <Play className="h-4 w-4" />
                    {techUpdating ? 'Updating...' : 'Start Work (In Progress)'}
                  </button>
                </div>
              )}

              {request.status === 'IN_PROGRESS' && (
                <div className="mt-4 space-y-3">
                  <p className="text-xs text-slate-600">
                    Provide a resolution note to mark this request as <strong>Resolved</strong>.
                  </p>
                  <div>
                    <label htmlFor="tech-resolution" className="mb-1 block text-xs font-medium text-slate-700">
                      Resolution Note <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="tech-resolution"
                      rows={3}
                      value={techResolutionNote}
                      onChange={(e) => setTechResolutionNote(e.target.value)}
                      placeholder="Describe the repair completed..."
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="tech-remarks-done" className="mb-1 block text-xs font-medium text-slate-700">
                      Additional Remarks (optional)
                    </label>
                    <input
                      id="tech-remarks-done"
                      type="text"
                      value={techRemarks}
                      onChange={(e) => setTechRemarks(e.target.value)}
                      placeholder="Optional status note"
                      className="input-field"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={techUpdating}
                    onClick={() => handleTechTransition('RESOLVED')}
                    className="btn-primary w-full bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {techUpdating ? 'Updating...' : 'Mark as Resolved'}
                  </button>
                </div>
              )}

              {(request.status === 'RESOLVED' || request.status === 'REJECTED') && (
                <p className="mt-3 text-sm text-slate-500">
                  This request is {STATUS_LABELS[request.status].toLowerCase()}. No further transitions are available.
                </p>
              )}
            </div>
          )}

          {/* Administrator Actions */}
          {isAdmin && (
            <>
              <div className="card p-5">
                <h2 className="text-base font-semibold text-[#08285e]">Assign Technician</h2>
                {canAdminAssign ? (
                  <form onSubmit={handleAssignTechnician} className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="assign-tech" className="mb-1 block text-xs font-medium text-slate-700">
                        Maintenance Staff
                      </label>
                      <select
                        id="assign-tech"
                        value={assignTechId}
                        onChange={(e) => setAssignTechId(e.target.value)}
                        className="input-field"
                        required
                      >
                        <option value="">Select technician...</option>
                        {technicians.map((tech) => (
                          <option key={tech.userId} value={tech.userId}>
                            {tech.fullName} ({tech.email})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="assign-remarks" className="mb-1 block text-xs font-medium text-slate-700">
                        Assignment Remarks (optional)
                      </label>
                      <input
                        id="assign-remarks"
                        type="text"
                        value={assignRemarks}
                        onChange={(e) => setAssignRemarks(e.target.value)}
                        placeholder="Instructions for technician..."
                        className="input-field"
                      />
                    </div>
                    <button type="submit" disabled={assigning} className="btn-primary w-full">
                      {assigning
                        ? 'Assigning...'
                        : request.assignedTo
                          ? 'Reassign Technician'
                          : 'Assign Technician'}
                    </button>
                  </form>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    Requests with status {STATUS_LABELS[request.status]} cannot be assigned to a technician.
                  </p>
                )}
              </div>

              <div className="card p-5">
                <h2 className="text-base font-semibold text-[#08285e]">Update Priority</h2>
                <form onSubmit={handleUpdatePriority} className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="admin-priority" className="mb-1 block text-xs font-medium text-slate-700">
                      Priority Level
                    </label>
                    <select
                      id="admin-priority"
                      value={selectedPriority}
                      onChange={(e) => setSelectedPriority(e.target.value)}
                      className="input-field"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {PRIORITY_LABELS[p]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={updatingPriority || selectedPriority === request.priority}
                    className="btn-secondary w-full"
                  >
                    {updatingPriority ? 'Updating...' : 'Save Priority'}
                  </button>
                </form>
              </div>

              <div className="card p-5">
                <h2 className="text-base font-semibold text-[#08285e]">Change Status</h2>
                <form onSubmit={handleAdminStatusUpdate} className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="admin-status" className="mb-1 block text-xs font-medium text-slate-700">
                      New Status
                    </label>
                    <select
                      id="admin-status"
                      value={adminStatus}
                      onChange={(e) => setAdminStatus(e.target.value)}
                      className="input-field"
                      required
                    >
                      <option value="">Select status...</option>
                      {REQUEST_STATUSES.filter((s) => s !== request.status).map((s) => (
                        <option
                          key={s}
                          value={s}
                          disabled={s === 'ASSIGNED' && request.assignedTo == null}
                        >
                          {STATUS_LABELS[s]}
                          {s === 'ASSIGNED' && request.assignedTo == null ? ' (Assign tech first)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {adminStatus === 'RESOLVED' && (
                    <div>
                      <label htmlFor="admin-res-note" className="mb-1 block text-xs font-medium text-slate-700">
                        Resolution Note (optional)
                      </label>
                      <textarea
                        id="admin-res-note"
                        rows={2}
                        value={adminResolutionNote}
                        onChange={(e) => setAdminResolutionNote(e.target.value)}
                        placeholder="Summary of resolution..."
                        className="input-field"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="admin-remarks" className="mb-1 block text-xs font-medium text-slate-700">
                      Remarks (optional)
                    </label>
                    <input
                      id="admin-remarks"
                      type="text"
                      value={adminRemarks}
                      onChange={(e) => setAdminRemarks(e.target.value)}
                      placeholder="Reason for status change..."
                      className="input-field"
                    />
                  </div>

                  <button type="submit" disabled={updatingStatus || !adminStatus} className="btn-primary w-full">
                    {updatingStatus ? 'Updating...' : 'Update Status'}
                  </button>
                </form>
              </div>
            </>
          )}

          {/* Student / Staff Helpful Status Guide */}
          {!isAdmin && !isMaintenance && (
            <div className="card p-5">
              <h2 className="text-base font-semibold text-[#08285e]">Request Lifecycle</h2>
              <p className="mt-1.5 text-xs text-slate-500">
                You can edit your request while it is <strong>Pending</strong>, and cancel/delete it before a technician is assigned.
              </p>
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Current Status</span>
                  <StatusBadge status={request.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span>Editable</span>
                  <span className="font-medium text-slate-900">{canOwnerEdit ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Deletable</span>
                  <span className="font-medium text-slate-900">{canOwnerDelete ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <RequestFormModal
        open={editOpen}
        initialRequest={request}
        categories={categories}
        onSubmit={handleOwnerUpdate}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmModal
        open={deleteOpen}
        title={`Delete Request #${request.requestId}?`}
        description="This will permanently cancel and delete your pending unassigned request."
        confirmLabel="Delete Request"
        loading={deleting}
        onConfirm={handleOwnerDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}
