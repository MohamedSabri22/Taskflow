import { isTaskOverdue, isTaskToday, isTaskUpcoming } from './dateUtils';

export const DEFAULT_CATEGORIES = [
  { name: 'Work', color: '#3B82F6', is_default: true },
  { name: 'Personal', color: '#22C55E', is_default: true },
  { name: 'Study', color: '#A855F7', is_default: true },
  { name: 'Shopping', color: '#F59E0B', is_default: true },
];

export const CATEGORY_COLOR_PALETTE = [
  '#22C55E',
  '#3B82F6',
  '#A855F7',
  '#F59E0B',
  '#EF4444',
  '#06B6D4',
  '#EC4899',
  '#10B981',
  '#6366F1',
  '#F97316',
];

export const PRIORITY_CONFIG = {
  high: {
    label: 'High',
    weight: 3,
    badgeClass: 'bg-red-500/15 text-red-400 border border-red-500/30',
    dotClass: 'bg-red-400',
  },
  medium: {
    label: 'Medium',
    weight: 2,
    badgeClass: 'bg-orange-500/15 text-orange-400 border border-orange-500/30',
    dotClass: 'bg-orange-400',
  },
  low: {
    label: 'Low',
    weight: 1,
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  },
};

export function computeTaskStats(tasks, now = new Date()) {
  const total = tasks.length;
  let completed = 0;
  let pending = 0;
  let overdue = 0;
  let today = 0;
  let upcoming = 0;

  for (const task of tasks) {
    if (task.is_completed) {
      completed += 1;
    } else {
      pending += 1;
      if (isTaskOverdue(task, now)) {
        overdue += 1;
      }
      if (isTaskToday(task, now)) {
        today += 1;
      }
      if (isTaskUpcoming(task, now)) {
        upcoming += 1;
      }
    }
  }

  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    pending,
    overdue,
    today,
    upcoming,
    completionRate,
  };
}

export function filterTasks(
  tasks,
  {
    navView = 'dashboard',
    statusFilter = 'all',
    priorityFilter = 'all',
    categoryFilter = 'all',
    searchQuery = '',
    now = new Date(),
  } = {}
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    // 1. Primary sidebar navigation view filter
    if (navView === 'today' && !isTaskToday(task, now)) {
      return false;
    }
    if (navView === 'upcoming' && !isTaskUpcoming(task, now)) {
      return false;
    }
    if (navView === 'completed' && !task.is_completed) {
      return false;
    }

    // 2. Status / timeframe filter dropdown
    if (statusFilter === 'completed' && !task.is_completed) return false;
    if (statusFilter === 'pending' && task.is_completed) return false;
    if (statusFilter === 'overdue' && !isTaskOverdue(task, now)) return false;
    if (statusFilter === 'today' && !isTaskToday(task, now)) return false;
    if (statusFilter === 'upcoming' && !isTaskUpcoming(task, now)) return false;

    // 3. Priority filter
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
      return false;
    }

    // 4. Category filter
    if (categoryFilter !== 'all') {
      if (categoryFilter === 'uncategorized') {
        if (task.category_id) return false;
      } else if (task.category_id !== categoryFilter) {
        return false;
      }
    }

    // 5. Search query (title or description)
    if (normalizedQuery) {
      const titleMatch = (task.title || '').toLowerCase().includes(normalizedQuery);
      const descMatch = (task.description || '').toLowerCase().includes(normalizedQuery);
      if (!titleMatch && !descMatch) return false;
    }

    return true;
  });
}

export function sortTasks(tasks, sortBy = 'created_at') {
  const copy = [...tasks];

  copy.sort((a, b) => {
    // Keep incomplete tasks visually ahead unless sorting explicitly by something else?
    // Actually, explicit sorting should respect the user's chosen criterion directly.
    switch (sortBy) {
      case 'priority': {
        const weightA = PRIORITY_CONFIG[a.priority]?.weight ?? 0;
        const weightB = PRIORITY_CONFIG[b.priority]?.weight ?? 0;
        if (weightB !== weightA) return weightB - weightA;
        // Tie-breaker: earliest due date first, then newest created
        const dueA = a.due_date ? new Date(a.due_date).getTime() : Number.POSITIVE_INFINITY;
        const dueB = b.due_date ? new Date(b.due_date).getTime() : Number.POSITIVE_INFINITY;
        if (dueA !== dueB) return dueA - dueB;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }

      case 'due_date': {
        const dueA = a.due_date ? new Date(a.due_date).getTime() : Number.POSITIVE_INFINITY;
        const dueB = b.due_date ? new Date(b.due_date).getTime() : Number.POSITIVE_INFINITY;
        if (dueA !== dueB) return dueA - dueB;
        return (PRIORITY_CONFIG[b.priority]?.weight ?? 0) - (PRIORITY_CONFIG[a.priority]?.weight ?? 0);
      }

      case 'alphabetical': {
        return (a.title || '').localeCompare(b.title || '', undefined, {
          sensitivity: 'base',
        });
      }

      case 'created_at':
      default: {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    }
  });

  return copy;
}
