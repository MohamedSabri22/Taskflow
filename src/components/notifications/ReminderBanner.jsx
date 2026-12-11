import { AlertTriangle, BellRing, Clock, X } from 'lucide-react';

export default function ReminderBanner({
  overdueCount,
  dueSoonCount,
  permission,
  onEnableBrowserNotifications,
  onViewOverdue,
  onViewUpcoming,
  onDismiss,
}) {
  if (overdueCount === 0 && dueSoonCount === 0) return null;

  const isOverdue = overdueCount > 0;

  return (
    <div
      role="region"
      aria-label="Deadline Reminders"
      className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isOverdue
          ? 'bg-red-500/10 border-red-500/35 text-red-200'
          : 'bg-orange-500/10 border-orange-500/30 text-orange-200'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isOverdue ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'
          }`}
        >
          {isOverdue ? <AlertTriangle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
        </div>
        <div>
          <p className="text-sm font-semibold text-[#F8FAFC]">
            {isOverdue
              ? `${overdueCount} overdue task${overdueCount > 1 ? 's' : ''} require your attention`
              : `${dueSoonCount} task${dueSoonCount > 1 ? 's' : ''} due soon`}
          </p>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            {isOverdue && dueSoonCount > 0
              ? `Plus ${dueSoonCount} upcoming deadline${dueSoonCount > 1 ? 's' : ''} within your reminder window.`
              : 'Stay on top of your deadlines to keep your schedule on track.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {isOverdue && (
          <button
            type="button"
            onClick={onViewOverdue}
            className="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-xs font-semibold text-red-200 transition-colors cursor-pointer"
          >
            View Overdue
          </button>
        )}
        {dueSoonCount > 0 && !isOverdue && (
          <button
            type="button"
            onClick={onViewUpcoming}
            className="px-3 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-xs font-semibold text-orange-200 transition-colors cursor-pointer"
          >
            View Today / Upcoming
          </button>
        )}
        {permission === 'default' && (
          <button
            type="button"
            onClick={onEnableBrowserNotifications}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#111C2E] hover:bg-[#172438] border border-white/10 text-xs font-medium text-[#86EFAC] transition-colors cursor-pointer"
          >
            <BellRing className="w-3.5 h-3.5" />
            Enable Browser Alerts
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 cursor-pointer"
            aria-label="Dismiss reminder banner"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
