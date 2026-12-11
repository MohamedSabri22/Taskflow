import { AlertTriangle, Calendar, Check, Clock, Edit3, Trash2 } from 'lucide-react';
import {
  formatCreatedAt,
  formatDeadline,
  formatOverdueDuration,
  isTaskOverdue,
} from '../../utils/dateUtils';
import CategoryBadge from '../categories/CategoryBadge';
import PriorityBadge from './PriorityBadge';

export default function TaskCard({
  task,
  category,
  now,
  onToggleComplete,
  onEdit,
  onRequestDelete,
}) {
  const overdue = isTaskOverdue(task, now);
  const completed = Boolean(task.is_completed);

  const cardBorderClass = completed
    ? 'border-white/5 bg-[#172438]/50 opacity-75'
    : overdue
      ? 'border-red-500/45 bg-red-950/15 hover:border-red-400/70'
      : 'border-white/10 bg-[#172438] hover:border-[#22C55E]/35';

  return (
    <article
      className={`group rounded-2xl border p-4 sm:p-5 transition-all duration-200 shadow-sm hover:shadow-lg ${cardBorderClass}`}
    >
      <div className="flex items-start gap-3.5">
        {/* Completion Checkbox */}
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          aria-label={completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
          className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
            completed
              ? 'bg-[#22C55E] border-[#22C55E] text-[#0B1220]'
              : overdue
                ? 'border-red-400/70 hover:border-red-400 bg-[#0B1220]/50'
                : 'border-[#94A3B8]/50 hover:border-[#22C55E] bg-[#0B1220]/50'
          }`}
        >
          {completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3
              className={`text-base font-semibold leading-snug break-words ${
                completed ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC]'
              }`}
            >
              {task.title}
            </h3>

            {/* Action Buttons */}
            <div className="flex items-center gap-1 sm:opacity-80 sm:group-hover:opacity-100 transition-opacity shrink-0">
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#86EFAC] hover:bg-white/5 transition-colors cursor-pointer"
                aria-label={`Edit "${task.title}"`}
                title="Edit task"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(task)}
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                aria-label={`Delete "${task.title}"`}
                title="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {task.description && (
            <p
              className={`mt-1.5 text-sm leading-relaxed whitespace-pre-line break-words ${
                completed ? 'text-[#94A3B8]/70 line-through' : 'text-[#94A3B8]'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Metadata Badges */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <PriorityBadge priority={task.priority} />
            {category && <CategoryBadge category={category} />}

            {task.due_date && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  overdue
                    ? 'bg-red-500/15 text-red-300 border border-red-500/35'
                    : completed
                      ? 'bg-[#0B1220]/50 text-[#94A3B8] border border-white/5'
                      : 'bg-[#0B1220]/70 text-[#94A3B8] border border-white/10'
                }`}
              >
                {overdue ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                ) : (
                  <Calendar className="w-3.5 h-3.5 text-[#86EFAC]" />
                )}
                <span>
                  {formatDeadline(task.due_date, now)}
                  {overdue ? ` (${formatOverdueDuration(task.due_date, now)})` : ''}
                </span>
              </span>
            )}

            {task.created_at && (
              <span className="inline-flex items-center gap-1 text-xs text-[#94A3B8]/75 ml-auto">
                <Clock className="w-3 h-3" />
                Created {formatCreatedAt(task.created_at)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
