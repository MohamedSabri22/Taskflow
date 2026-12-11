import { CheckCircle2, Plus } from 'lucide-react';

export default function EmptyState({
  icon: Icon = CheckCircle2,
  title = 'No tasks found',
  description = 'Get started by creating a new task or adjusting your active filters.',
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) {
  return (
    <div className="bg-[#172438]/70 border border-white/10 rounded-2xl px-6 py-12 text-center flex flex-col items-center justify-center">
      <div className="w-14 h-14 rounded-2xl bg-[#111C2E] border border-[#22C55E]/20 flex items-center justify-center mb-4 shadow-inner">
        <Icon className="w-7 h-7 text-[#22C55E]" />
      </div>
      <h3 className="text-base font-semibold text-[#F8FAFC] mb-1.5">{title}</h3>
      <p className="text-sm text-[#94A3B8] max-w-md mb-6">{description}</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer shadow-lg shadow-[#22C55E]/15"
          >
            <Plus className="w-4 h-4" />
            {actionLabel}
          </button>
        )}
        {secondaryLabel && onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111C2E] hover:bg-[#1E2E47] text-[#F8FAFC] border border-white/10 font-medium text-sm transition-colors cursor-pointer"
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
