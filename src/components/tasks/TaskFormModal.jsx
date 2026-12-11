import { useEffect, useState } from 'react';
import { Calendar, Clock, X } from 'lucide-react';
import {
  formatCreatedAt,
  fromDateAndTimeInputs,
  toDateAndTimeInputs,
} from '../../utils/dateUtils';

const PRIORITIES = [
  { value: 'high', label: 'High', activeClass: 'bg-red-500/20 border-red-500/50 text-red-300' },
  { value: 'medium', label: 'Medium', activeClass: 'bg-orange-500/20 border-orange-500/50 text-orange-300' },
  { value: 'low', label: 'Low', activeClass: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' },
];

export default function TaskFormModal({
  open,
  taskToEdit,
  categories,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(taskToEdit);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [categoryId, setCategoryId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setPriority(taskToEdit.priority || 'medium');
      setCategoryId(taskToEdit.category_id || '');
      const { date, time } = toDateAndTimeInputs(taskToEdit.due_date);
      setDueDate(date);
      setDueTime(time);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategoryId(categories[0]?.id || '');
      setDueDate('');
      setDueTime('');
    }
    setFormError('');
  }, [open, taskToEdit, categories]);

  if (!open) return null;

  const setQuickDate = (daysFromToday) => {
    const target = new Date();
    target.setDate(target.getDate() + daysFromToday);
    const y = target.getFullYear();
    const m = String(target.getMonth() + 1).padStart(2, '0');
    const d = String(target.getDate()).padStart(2, '0');
    setDueDate(`${y}-${m}-${d}`);
    if (!dueTime) setDueTime('18:00');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Task title is required.');
      return;
    }
    if (trimmedTitle.length > 200) {
      setFormError('Task title must be 200 characters or fewer.');
      return;
    }
    if (dueTime && !dueDate) {
      setFormError('Please select a due date when specifying a due time.');
      return;
    }

    const isoDueDate = dueDate ? fromDateAndTimeInputs(dueDate, dueTime) : null;

    setSubmitting(true);
    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim(),
        priority,
        category_id: categoryId || null,
        due_date: isoDueDate,
      });
      onClose();
    } catch (err) {
      setFormError(err.message || 'Failed to save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg bg-[#172438] border border-white/10 rounded-2xl shadow-2xl p-6 animate-slide-up my-auto">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h2 id="task-modal-title" className="text-lg font-bold text-[#F8FAFC]">
              {isEditing ? 'Edit Task' : 'Create New Task'}
            </h2>
            {isEditing && taskToEdit.created_at && (
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Created on {formatCreatedAt(taskToEdit.created_at)}
              </p>
            )}
          </div>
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
          {/* Title */}
          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Task Title <span className="text-red-400">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Finalize Q4 product roadmap"
              maxLength={200}
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-description" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, checklists, or acceptance criteria..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 resize-y"
            />
          </div>

          {/* Priority + Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                Priority Level
              </span>
              <div className="grid grid-cols-3 gap-2">
                {PRIORITIES.map((p) => {
                  const selected = priority === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => setPriority(p.value)}
                      className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        selected
                          ? p.activeClass
                          : 'bg-[#0B1220] border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="task-category" className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                Category
              </label>
              <select
                id="task-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] cursor-pointer"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Due Date & Time */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Due Date &amp; Time
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQuickDate(0)}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-[#0B1220] hover:bg-[#1E2E47] text-[#86EFAC] border border-white/10 cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setQuickDate(1)}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-[#0B1220] hover:bg-[#1E2E47] text-[#86EFAC] border border-white/10 cursor-pointer"
                >
                  Tomorrow
                </button>
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => {
                      setDueDate('');
                      setDueTime('');
                    }}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-[#0B1220] hover:bg-red-500/15 text-[#94A3B8] hover:text-red-300 border border-white/10 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  aria-label="Due date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC]"
                />
              </div>
              <div className="relative">
                <Clock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  aria-label="Due time"
                  value={dueTime}
                  onChange={(e) => setDueTime(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#111C2E] hover:bg-[#1E2E47] text-[#F8FAFC] border border-white/10 text-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 shadow-lg shadow-[#22C55E]/20"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
