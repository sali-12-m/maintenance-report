import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PRIORITIES, PRIORITY_LABELS } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';
import ErrorAlert from '../common/ErrorAlert';

export default function RequestFormModal({
  open,
  initialRequest = null,
  categories = [],
  onSubmit,
  onClose,
}) {
  const isEditing = Boolean(initialRequest);

  const [form, setForm] = useState({
    categoryId: '',
    title: '',
    location: '',
    priority: 'MEDIUM',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (initialRequest) {
      setForm({
        categoryId: String(initialRequest.categoryId || ''),
        title: initialRequest.title || '',
        location: initialRequest.location || '',
        priority: initialRequest.priority || 'MEDIUM',
        description: initialRequest.description || '',
      });
    } else {
      setForm({
        categoryId: categories.length > 0 ? String(categories[0].categoryId) : '',
        title: '',
        location: '',
        priority: 'MEDIUM',
        description: '',
      });
    }
  }, [open, initialRequest, categories]);

  if (!open) return null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.categoryId) {
      setError('Please select a maintenance category.');
      return;
    }
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!form.location.trim()) {
      setError('Location is required.');
      return;
    }
    if (!form.description.trim()) {
      setError('Description is required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        categoryId: Number(form.categoryId),
        title: form.title.trim(),
        location: form.location.trim(),
        priority: form.priority,
        description: form.description.trim(),
      });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#061a3c]/55 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#08285e]">
              {isEditing ? `Edit Request #${initialRequest.requestId}` : 'Submit Maintenance Request'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditing
                ? 'Only pending requests can be modified.'
                : 'Describe the campus maintenance issue and its exact location.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <ErrorAlert message={error} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="modal-category" className="mb-1.5 block text-sm font-medium text-slate-700">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="modal-category"
                value={form.categoryId}
                onChange={handleChange('categoryId')}
                className="input-field"
                required
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.categoryId} value={cat.categoryId}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="modal-priority" className="mb-1.5 block text-sm font-medium text-slate-700">
                Priority
              </label>
              <select
                id="modal-priority"
                value={form.priority}
                onChange={handleChange('priority')}
                className="input-field"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="modal-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              Issue Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="modal-title"
              type="text"
              maxLength={200}
              value={form.title}
              onChange={handleChange('title')}
              placeholder="e.g., Flickering fluorescent light in Room 204"
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="modal-location" className="mb-1.5 block text-sm font-medium text-slate-700">
              Location <span className="text-rose-500">*</span>
            </label>
            <input
              id="modal-location"
              type="text"
              maxLength={200}
              value={form.location}
              onChange={handleChange('location')}
              placeholder="e.g., Science Building, Floor 2, Room 204"
              className="input-field"
              required
            />
          </div>

          <div>
            <label htmlFor="modal-description" className="mb-1.5 block text-sm font-medium text-slate-700">
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="modal-description"
              rows={4}
              maxLength={4000}
              value={form.description}
              onChange={handleChange('description')}
              placeholder="Provide detailed information to help maintenance staff locate and resolve the issue..."
              className="input-field"
              required
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
