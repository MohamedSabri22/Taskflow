import { useState } from 'react';
import { Edit3, FolderKanban, Lock, Plus, Trash2, ArrowRight } from 'lucide-react';
import ConfirmDialog from '../common/ConfirmDialog';
import CategoryFormModal from './CategoryFormModal';

export default function CategoryManager({
  categories,
  tasks,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onFilterByCategory,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    if (editingCategory) {
      await onUpdateCategory(editingCategory.id, payload);
    } else {
      await onCreateCategory(payload);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteCategory(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="bg-[#111C2E] border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/30 flex items-center justify-center shrink-0">
            <FolderKanban className="w-5 h-5 text-[#22C55E]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#F8FAFC]">Task Categories</h2>
            <p className="text-sm text-[#94A3B8] mt-0.5">
              Organize tasks across default workspaces or create your own custom categories.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer shadow-lg shadow-[#22C55E]/15 shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const catTasks = tasks.filter((t) => t.category_id === cat.id);
          const totalCount = catTasks.length;
          const completedCount = catTasks.filter((t) => t.is_completed).length;
          const pendingCount = totalCount - completedCount;

          return (
            <div
              key={cat.id}
              className="bg-[#172438] border border-white/10 hover:border-[#22C55E]/35 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <h3 className="text-base font-semibold text-[#F8FAFC] truncate">{cat.name}</h3>
                  </div>

                  {cat.is_default ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#0B1220] text-[#94A3B8] border border-white/10 shrink-0">
                      <Lock className="w-3 h-3" />
                      Default
                    </span>
                  ) : (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(cat)}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#86EFAC] hover:bg-white/5 cursor-pointer"
                        aria-label={`Edit category ${cat.name}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        aria-label={`Delete category ${cat.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center bg-[#0B1220]/70 border border-white/5 rounded-xl p-3">
                  <div>
                    <p className="text-lg font-bold text-[#F8FAFC] tabular-nums">{totalCount}</p>
                    <p className="text-[11px] text-[#94A3B8]">Total</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-amber-300 tabular-nums">{pendingCount}</p>
                    <p className="text-[11px] text-[#94A3B8]">Pending</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-[#86EFAC] tabular-nums">{completedCount}</p>
                    <p className="text-[11px] text-[#94A3B8]">Done</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onFilterByCategory(cat.id)}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#111C2E] hover:bg-[#1E2E47] border border-white/10 text-xs font-semibold text-[#86EFAC] transition-colors cursor-pointer"
              >
                <span>View Tasks in {cat.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <CategoryFormModal
        open={modalOpen}
        categoryToEdit={editingCategory}
        existingCategories={categories}
        onSave={handleSave}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Custom Category?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Existing tasks in this category will be kept as uncategorized.`}
        confirmLabel="Delete Category"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
