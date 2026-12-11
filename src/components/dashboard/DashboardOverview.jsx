import {
  AlertTriangle,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  ListTodo,
} from 'lucide-react';
import CompletionProgress from './CompletionProgress';
import StatCard from './StatCard';

export default function DashboardOverview({
  userName,
  stats,
  onSelectFilterShortcut,
}) {
  const todayFormatted = new Date().toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section className="space-y-5" aria-label="Dashboard Overview">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-[#172438] to-[#111C2E] border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#86EFAC]">
            {todayFormatted}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] mt-1">
            Welcome back, {userName}
          </h2>
          <p className="text-sm text-[#94A3B8] mt-1">
            {stats.pending === 0
              ? 'All caught up! Add a new task whenever inspiration strikes.'
              : `You have ${stats.pending} pending task${stats.pending === 1 ? '' : 's'}${
                  stats.overdue > 0
                    ? ` and ${stats.overdue} overdue item${stats.overdue === 1 ? '' : 's'} needing attention.`
                    : '.'
                }`}
          </p>
        </div>
      </div>

      {/* 6 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={ListTodo}
          accentClass="text-[#86EFAC] bg-[#22C55E]/15 border-[#22C55E]/25"
          onClick={() => onSelectFilterShortcut('all', 'all')}
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          accentClass="text-[#22C55E] bg-[#22C55E]/15 border-[#22C55E]/30"
          onClick={() => onSelectFilterShortcut('completed', 'completed')}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={Clock}
          accentClass="text-sky-400 bg-sky-500/15 border-sky-500/25"
          onClick={() => onSelectFilterShortcut('all', 'pending')}
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          icon={AlertTriangle}
          accentClass="text-red-400 bg-red-500/15 border-red-500/30"
          highlight={stats.overdue > 0}
          onClick={() => onSelectFilterShortcut('all', 'overdue')}
        />
        <StatCard
          label="Today's Tasks"
          value={stats.today}
          icon={CalendarDays}
          accentClass="text-amber-400 bg-amber-500/15 border-amber-500/25"
          onClick={() => onSelectFilterShortcut('today', 'all')}
        />
        <StatCard
          label="Upcoming"
          value={stats.upcoming}
          icon={CalendarClock}
          accentClass="text-purple-400 bg-purple-500/15 border-purple-500/25"
          onClick={() => onSelectFilterShortcut('upcoming', 'all')}
        />
      </div>

      {/* Completion Progress Bar */}
      <CompletionProgress
        completed={stats.completed}
        total={stats.total}
        completionRate={stats.completionRate}
      />
    </section>
  );
}
