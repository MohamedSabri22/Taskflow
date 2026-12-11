/**
 * Date and deadline utility functions for TaskFlow.
 * All calendar comparisons use the user's local timezone.
 */

export function getStartOfLocalDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getEndOfLocalDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function isSameLocalDay(dateA, dateB) {
  const a = new Date(dateA);
  const b = new Date(dateB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isDueToday(dueDate, now = new Date()) {
  if (!dueDate) return false;
  return isSameLocalDay(dueDate, now);
}

export function isTaskOverdue(task, now = new Date()) {
  if (!task || task.is_completed || !task.due_date) return false;
  return new Date(task.due_date).getTime() < now.getTime();
}

export function isTaskToday(task, now = new Date()) {
  if (!task || !task.due_date) return false;
  return isDueToday(task.due_date, now);
}

export function isTaskUpcoming(task, now = new Date()) {
  if (!task || task.is_completed || !task.due_date) return false;
  const endOfToday = getEndOfLocalDay(now).getTime();
  return new Date(task.due_date).getTime() > endOfToday;
}

export function isTaskDueSoon(task, hoursAhead = 24, now = new Date()) {
  if (!task || task.is_completed || !task.due_date) return false;
  const dueMs = new Date(task.due_date).getTime();
  const nowMs = now.getTime();
  const diffMs = dueMs - nowMs;
  return diffMs >= 0 && diffMs <= hoursAhead * 60 * 60 * 1000;
}

export function formatDeadline(dueDate, now = new Date()) {
  if (!dueDate) return 'No due date';

  const date = new Date(dueDate);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  const timeStr = date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const startToday = getStartOfLocalDay(now);
  const startDue = getStartOfLocalDay(date);
  const diffDays = Math.round((startDue.getTime() - startToday.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return `Today, ${timeStr}`;
  }
  if (diffDays === 1) {
    return `Tomorrow, ${timeStr}`;
  }
  if (diffDays === -1) {
    return `Yesterday, ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });

  return `${dateStr}, ${timeStr}`;
}

export function formatCreatedAt(createdAt) {
  if (!createdAt) return '';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatOverdueDuration(dueDate, now = new Date()) {
  if (!dueDate) return '';
  const diffMs = now.getTime() - new Date(dueDate).getTime();
  if (diffMs <= 0) return '';

  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${Math.max(1, diffMins)}m overdue`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h overdue`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d overdue`;
}

/**
 * Splits an ISO timestamp into local YYYY-MM-DD and HH:MM strings for form inputs.
 */
export function toDateAndTimeInputs(isoString) {
  if (!isoString) return { date: '', time: '' };
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return { date: '', time: '' };

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
}

/**
 * Combines local date (YYYY-MM-DD) and optional time (HH:MM) into an ISO timestamp.
 * If date is provided without time, defaults to 23:59 local time.
 */
export function fromDateAndTimeInputs(dateStr, timeStr) {
  if (!dateStr) return null;
  const effectiveTime = timeStr && timeStr.trim() ? timeStr.trim() : '23:59';
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = effectiveTime.split(':').map(Number);

  const localDate = new Date(year, month - 1, day, hours || 0, minutes || 0, 0, 0);
  if (Number.isNaN(localDate.getTime())) return null;
  return localDate.toISOString();
}
