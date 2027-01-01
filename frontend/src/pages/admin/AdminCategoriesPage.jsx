import { useCallback, useEffect, useState } from 'react';
import { FolderKanban, Info, Plus, X } from 'lucide-react';
import { categoryApi } from '../../api/categoryApi';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorAlert from '../../components/common/ErrorAlert';
import EmptyState from '../../components/common/EmptyState';

export default function AdminCategoriesPage() {
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await categoryApi.listCategories(true);
      setCategories(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!categoryName.trim()) {
      setFormError('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await categoryApi.createCategory({
        categoryName: categoryName.trim(),
        description: description.trim() || null,
      });
      toast.success(`Category "${created.categoryName}" created.`);
      setCategoryName('');
      setDescription('');
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Maintenance Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View existing campus maintenance categories and add new ones for reporters.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError('');
            setModalOpen(true);
          }}
          className="btn-primary self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          New Category
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
        <span>
          Categories support listing and creation via the backend API. Category editing and deactivation are not exposed in the current backend service.
        </span>
      </div>

      <ErrorAlert message={error} onRetry={loadCategories} />

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories found"
          description="Create a maintenance category so users can classify their requests."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.categoryId} className="card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-900">{cat.categoryName}</h2>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${
                      cat.isActive
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                        : 'bg-slate-100 text-slate-600 ring-slate-500/20'
                    }`}
                  >
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {cat.description || 'No description provided.'}
                </p>
              </div>
              <p className="mt-4 text-xs text-slate-400">Category ID #{cat.categoryId}</p>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">Create Category</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <ErrorAlert message={formError} />

              <div>
                <label htmlFor="cat-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="cat-name"
                  type="text"
                  maxLength={100}
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g., HVAC & Ventilation"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label htmlFor="cat-desc" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Air conditioning, heating, and ventilation issues"
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Creating...' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
