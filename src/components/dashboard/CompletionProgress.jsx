export default function CompletionProgress({ completed, total, completionRate }) {
  return (
    <div className="bg-[#172438] border border-white/10 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 className="text-sm font-semibold text-[#F8FAFC]">Task Completion Progress</h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            {completed} of {total} task{total === 1 ? '' : 's'} completed
          </p>
        </div>
        <span className="text-lg font-bold text-[#86EFAC] tabular-nums">{completionRate}%</span>
      </div>
      <div
        className="w-full h-3 rounded-full bg-[#0B1220] border border-white/5 overflow-hidden"
        role="progressbar"
        aria-valuenow={completionRate}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Overall task completion percentage"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#86EFAC] transition-all duration-500"
          style={{ width: `${completionRate}%` }}
        />
      </div>
    </div>
  );
}
