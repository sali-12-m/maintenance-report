import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { requestApi } from '../../api/requestApi';
import { maintenanceApi } from '../../api/maintenanceApi';
import { categoryApi } from '../../api/categoryApi';
import { adminApi } from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';
import RequestFilters from '../../components/requests/RequestFilters';
import RequestTable from '../../components/requests/RequestTable';
import RequestFormModal from '../../components/requests/RequestFormModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';

const createInitialFilters = (statusParam = '') => ({
  search: '',
  status: statusParam,
  priority: '',
  categoryId: '',
  assignedTo: '',
  fromDate: '',
  toDate: '',
});

export default function RequestsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const isMaintenance = user?.role === ROLES.MAINTENANCE;
  const isAdmin = user?.role === ROLES.ADMIN;
  const canCreate = user?.role === ROLES.STUDENT || user?.role === ROLES.STAFF;

  const [filters, setFilters] = useState(() =>
    createInitialFilters(searchParams.get('status') || '')
  );
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [requests, setRequests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [deletingRequest, setDeletingRequest] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    let active = true;
    const loadMetadata = async () => {
      try {
        const cats = await categoryApi.listCategories(false);
        if (active) setCategories(cats);
        if (isAdmin) {
          const techs = await adminApi.listUsers({ role: 'MAINTENANCE', active: true });
          if (active) setTechnicians(techs);
        }
      } catch {
        // Metadata load failures are surfaced when actions require them
      }
    };
    loadMetadata();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = {
        search: debouncedSearch,
        status: filters.status,
        priority: filters.priority,
        categoryId: filters.categoryId,
        assignedTo: filters.assignedTo,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
      };
      const data = isMaintenance
        ? await maintenanceApi.listAssignedRequests(query)
        : await requestApi.listRequests(query);
      setRequests(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [
    isMaintenance,
    debouncedSearch,
    filters.status,
    filters.priority,
    filters.categoryId,
    filters.assignedTo,
    filters.fromDate,
    filters.toDate,
  ]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleOpenCreate = () => {
    setEditingRequest(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (req) => {
    setEditingRequest(req);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    if (editingRequest) {
      await requestApi.updateRequest(editingRequest.requestId, payload);
      toast.success(`Request #${editingRequest.requestId} updated.`);
    } else {
      const created = await requestApi.createRequest(payload);
      toast.success(`Request #${created.requestId} submitted.`);
    }
    loadRequests();
  };

  const handleConfirmDelete = async () => {
    if (!deletingRequest) return;
    setDeleting(true);
    try {
      await requestApi.deleteRequest(deletingRequest.requestId);
      toast.success(`Request #${deletingRequest.requestId} deleted.`);
      setDeletingRequest(null);
      loadRequests();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const pageTitle = isAdmin
    ? 'All Maintenance Requests'
    : isMaintenance
      ? 'Assigned Maintenance Tasks'
      : 'My Maintenance Requests';

  const pageSubtitle = isAdmin
    ? 'Review, triage, assign technicians, and manage campus maintenance requests.'
    : isMaintenance
      ? 'View tasks assigned to you and track progress through resolution.'
      : 'Search, track, edit pending issues, or submit a new maintenance request.';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={
          isAdmin
            ? 'ASTU Administration'
            : isMaintenance
              ? 'ASTU Facilities Team'
              : 'ASTU Maintenance Portal'
        }
        title={pageTitle}
        subtitle={pageSubtitle}
        actions={
          canCreate ? (
            <button type="button" onClick={handleOpenCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              Submit Request
            </button>
          ) : null
        }
      />

      <RequestFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(createInitialFilters(''))}
        categories={categories}
        technicians={technicians}
        showTechnicianFilter={isAdmin}
        showDateFilters={!isAdmin}
      />

      <ErrorAlert message={error} onRetry={loadRequests} />

      {loading ? (
        <LoadingSpinner label="Loading maintenance requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No requests match your view"
          description={
            canCreate
              ? 'Try adjusting your filters or submit a new campus maintenance request.'
              : isAdmin
                ? 'No maintenance requests match your current filter selection.'
                : 'No assigned requests match your current filter selection.'
          }
          action={
            canCreate ? (
              <button type="button" onClick={handleOpenCreate} className="btn-primary">
                <Plus className="h-4 w-4" /> Submit Request
              </button>
            ) : null
          }
        />
      ) : (
        <RequestTable
          requests={requests}
          currentUserId={user.userId}
          showReporter={isAdmin || isMaintenance}
          showAssignee={!isMaintenance}
          onEdit={!isMaintenance ? handleOpenEdit : undefined}
          onDelete={!isMaintenance ? setDeletingRequest : undefined}
        />
      )}

      <RequestFormModal
        open={formModalOpen}
        initialRequest={editingRequest}
        categories={categories}
        onSubmit={handleFormSubmit}
        onClose={() => {
          setFormModalOpen(false);
          setEditingRequest(null);
        }}
      />

      <ConfirmModal
        open={Boolean(deletingRequest)}
        title={`Delete Request #${deletingRequest?.requestId}?`}
        description="This will permanently cancel and remove your pending unassigned request. This action cannot be undone."
        confirmLabel="Delete Request"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingRequest(null)}
      />
    </div>
  );
}
