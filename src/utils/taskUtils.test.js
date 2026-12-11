import { describe, expect, it } from 'vitest';
import { computeTaskStats, filterTasks, sortTasks } from './taskUtils';

describe('taskUtils', () => {
  const fixedNow = new Date(2026, 11, 10, 12, 0, 0);

  const sampleTasks = [
    {
      id: '1',
      title: 'Prepare sprint demo',
      description: 'Slides and live environment check',
      priority: 'high',
      category_id: 'cat-work',
      due_date: new Date(2026, 11, 10, 17, 0, 0).toISOString(), // Today
      is_completed: false,
      created_at: '2026-12-09T10:00:00.000Z',
    },
    {
      id: '2',
      title: 'Buy groceries',
      description: 'Milk, coffee beans, and vegetables',
      priority: 'low',
      category_id: 'cat-shopping',
      due_date: new Date(2026, 11, 12, 18, 0, 0).toISOString(), // Upcoming
      is_completed: false,
      created_at: '2026-12-10T08:00:00.000Z',
    },
    {
      id: '3',
      title: 'Submit tax form',
      description: 'Upload PDF receipt',
      priority: 'medium',
      category_id: 'cat-personal',
      due_date: new Date(2026, 11, 8, 12, 0, 0).toISOString(), // Overdue
      is_completed: false,
      created_at: '2026-12-01T08:00:00.000Z',
    },
    {
      id: '4',
      title: 'Complete React algorithms lab',
      description: 'Recursion and tree traversal exercises',
      priority: 'high',
      category_id: 'cat-study',
      due_date: new Date(2026, 11, 9, 12, 0, 0).toISOString(),
      is_completed: true,
      created_at: '2026-12-05T08:00:00.000Z',
    },
  ];

  it('computes accurate dashboard metrics and completion percentage', () => {
    const stats = computeTaskStats(sampleTasks, fixedNow);
    expect(stats).toEqual({
      total: 4,
      completed: 1,
      pending: 3,
      overdue: 1,
      today: 1,
      upcoming: 1,
      completionRate: 25,
    });
  });

  it('filters by status, priority, category, and search query', () => {
    expect(filterTasks(sampleTasks, { statusFilter: 'overdue', now: fixedNow }).map((t) => t.id)).toEqual(['3']);
    expect(filterTasks(sampleTasks, { statusFilter: 'completed', now: fixedNow }).map((t) => t.id)).toEqual(['4']);
    expect(filterTasks(sampleTasks, { priorityFilter: 'high', now: fixedNow }).map((t) => t.id)).toEqual(['1', '4']);
    expect(filterTasks(sampleTasks, { categoryFilter: 'cat-shopping', now: fixedNow }).map((t) => t.id)).toEqual(['2']);
    expect(filterTasks(sampleTasks, { searchQuery: 'coffee', now: fixedNow }).map((t) => t.id)).toEqual(['2']);
    expect(filterTasks(sampleTasks, { navView: 'today', now: fixedNow }).map((t) => t.id)).toEqual(['1']);
    expect(filterTasks(sampleTasks, { navView: 'upcoming', now: fixedNow }).map((t) => t.id)).toEqual(['2']);
  });

  it('sorts tasks by priority, due date, alphabetical order, and creation date', () => {
    expect(sortTasks(sampleTasks, 'priority').map((t) => t.id)).toEqual(['4', '1', '3', '2']);
    expect(sortTasks(sampleTasks, 'due_date').map((t) => t.id)).toEqual(['3', '4', '1', '2']);
    expect(sortTasks(sampleTasks, 'alphabetical').map((t) => t.id)).toEqual(['2', '4', '1', '3']);
    expect(sortTasks(sampleTasks, 'created_at').map((t) => t.id)).toEqual(['2', '1', '4', '3']);
  });
});
