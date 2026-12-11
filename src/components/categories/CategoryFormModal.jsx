import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_COLOR_PALETTE } from '../../utils/taskUtils';

export default function CategoryFormModal({
  open,
  categoryToEdit,
  existingCategories,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(categoryToEdit);
  const [name, setName] = useState('');
  const [color, setColor] = useState(CATEGORY_COLOR_PALETTE[0]);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (categoryToEdit) {
      setName(categoryToEdit.name || '');
      setColor(categoryToEdit.color || CATEGORY_COLOR_PALETTE[0]);
    } else {
      setName('');
      setColor(CATEGORY_COLOR_PALETTE[0]);
    }
    setFormError('');
  }, [open, categoryToEdit]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Category name is required.');
      return;
    }
    if (trimmed.length > 40) {
      setFormError('Category name must be 40 characters or fewer.');
      return;
    }

    const duplicate = existingCategories.some(
      (c) =>
        c.name.toLowerCase() === trimmed.toLowerCase() &&
        (!categoryToEdit || c.id !== categoryToEdit.id)
    );
    if (duplicate) {
      setFormError('A category with this name already exists.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({ name: trimmed, color });
      onClose();
    } catch (err) {
      setFormError(err.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
    >
      <div className="w-full max-w-md bg-[#172438] border border-white/10 rounded-2xl shadow-2xl p-6 animate-slide-up">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <h2 id="category-modal-title" className="text-lg font-bold text-[#F8FAFC]">
            {isEditing ? 'Edit Category' : 'New Custom Category'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-4 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="category-name" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Category Name <span className="text-red-400">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Fitness, Finance, Side Project"
              maxLength={40}
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50"
              required
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
              Badge Color
            </span>
            <div className="flex flex-wrap gap-2.5">
              {CATEGORY_COLOR_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Select color ${hex}`}
                  className={`w-8 h-8 rounded-full transition-transform cursor-pointer ${
                    color === hex
                      ? 'ring-2 ring-white ring-offset-2 ring-offset-[#172438] scale-110'
                      : 'hover:scale-105 opacity-85'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#111C2E] hover:bg-[#1E2E47] text-[#F8FAFC] border border-white/10 text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
