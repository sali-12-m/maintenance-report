import { Search, X } from 'lucide-react';
import { PRIORITIES, PRIORITY_LABELS, REQUEST_STATUSES, STATUS_LABELS } from '../../utils/constants';

export default function RequestFilters({
  filters,
  onChange,
  onReset,
  categories = [],
  technicians = [],
  showTechnicianFilter = false,
  showDateFilters = true,
}) {
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.status ||
      filters.priority ||
      filters.categoryId ||
      (showTechnicianFilter && filters.assignedTo) ||
      (showDateFilters && (filters.fromDate || filters.toDate))
  );

  const handleField = (field) => (e) => {
    onChange({ ...filters, [field]: e.target.value });
  };

  return (
    <div className="card p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <div className="sm:col-span-2">
          <label htmlFor="filter-search" className="mb-1 block text-xs font-medium text-slate-600">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-search"
              type="text"
              value={filters.search}
              onChange={handleField('search')}
              placeholder="Title, location, description..."
              className="input-field pl-9"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-status" className="mb-1 block text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={handleField('status')}
            className="input-field"
          >
            <option value="">All Statuses</option>
            {REQUEST_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-priority" className="mb-1 block text-xs font-medium text-slate-600">
            Priority
          </label>
          <select
            id="filter-priority"
            value={filters.priority}
            onChange={handleField('priority')}
            className="input-field"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className="mb-1 block text-xs font-medium text-slate-600">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.categoryId}
            onChange={handleField('categoryId')}
            className="input-field"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId}>
                {cat.categoryName}
              </option>
            ))}
          </select>
        </div>

        {showTechnicianFilter && (
          <div>
            <label htmlFor="filter-tech" className="mb-1 block text-xs font-medium text-slate-600">
              Assigned Technician
            </label>
            <select
              id="filter-tech"
              value={filters.assignedTo}
              onChange={handleField('assignedTo')}
              className="input-field"
            >
              <option value="">All Technicians</option>
              {technicians.map((tech) => (
                <option key={tech.userId} value={tech.userId}>
                  {tech.fullName}
                </option>
              ))}
            </select>
          </div>
        )}

        {showDateFilters && (
          <>
            <div>
              <label htmlFor="filter-from" className="mb-1 block text-xs font-medium text-slate-600">
                From Date
              </label>
              <input
                id="filter-from"
                type="date"
                value={filters.fromDate}
                onChange={handleField('fromDate')}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="filter-to" className="mb-1 block text-xs font-medium text-slate-600">
                To Date
              </label>
              <input
                id="filter-to"
                type="date"
                value={filters.toDate}
                onChange={handleField('toDate')}
                className="input-field"
              />
            </div>
          </>
        )}
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d5bbf] hover:text-[#08285e]"
          >
            <X className="h-3.5 w-3.5" />
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
