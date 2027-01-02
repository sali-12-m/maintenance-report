import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { categoryApi } from '../../api/categoryApi';
import { requestApi } from '../../api/requestApi';
import { useToast } from '../../context/ToastContext';
import { PRIORITIES, PRIORITY_LABELS } from '../../utils/constants';
import { getErrorMessage } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';

export default function NewRequestPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    categoryId: '',
    title: '',
    location: '',
    priority: 'MEDIUM',
    description: '',
  });

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      try {
        const list = await categoryApi.listCategories(false);
        if (!active) return;
        setCategories(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: String(list[0].categoryId) }));
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoadingCategories(false);
      }
    };
    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.categoryId) {
      setError('Please select a category.');
      return;
    }
    if (!form.title.trim() || !form.location.trim() || !form.description.trim()) {
      setError('Title, location, and description are required.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await requestApi.createRequest({
        categoryId: Number(form.categoryId),
        title: form.title.trim(),
        location: form.location.trim(),
        priority: form.priority,
        description: form.description.trim(),
      });
      toast.success(`Maintenance request #${created.requestId} submitted!`);
      navigate(`/requests/${created.requestId}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          to="/requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#08285e]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Requests
        </Link>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#1d5bbf]">
          ASTU Maintenance Portal
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#08285e]">
          Submit Maintenance Request
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Provide accurate location details and a clear description so our team can respond promptly.
        </p>
      </div>

      <div className="card p-6 sm:p-8">
        {loadingCategories ? (
          <LoadingSpinner label="Loading categories..." />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <ErrorAlert message={error} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="req-category" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Category <span className="text-rose-500">*</span>
                </label>
                <select
                  id="req-category"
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
                <label htmlFor="req-priority" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Priority Level
                </label>
                <select
                  id="req-priority"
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
              <label htmlFor="req-title" className="mb-1.5 block text-sm font-medium text-slate-700">
                Issue Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="req-title"
                type="text"
                maxLength={200}
                value={form.title}
                onChange={handleChange('title')}
                placeholder="e.g., Broken projector mount in Lecture Hall B"
                className="input-field"
                required
              />
            </div>

            <div>
              <label htmlFor="req-location" className="mb-1.5 block text-sm font-medium text-slate-700">
                Building & Room / Location <span className="text-rose-500">*</span>
              </label>
              <input
                id="req-location"
                type="text"
                maxLength={200}
                value={form.location}
                onChange={handleChange('location')}
                placeholder="e.g., Engineering Block, 3rd Floor, Room 302"
                className="input-field"
                required
              />
            </div>

            <div>
              <label htmlFor="req-description" className="mb-1.5 block text-sm font-medium text-slate-700">
                Detailed Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="req-description"
                rows={5}
                maxLength={4000}
                value={form.description}
                onChange={handleChange('description')}
                placeholder="Describe what is broken, any safety hazards, and when the issue started..."
                className="input-field"
                required
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {form.description.length} / 4000 characters
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <Link to="/requests" className="btn-secondary">
                Cancel
              </Link>
              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
