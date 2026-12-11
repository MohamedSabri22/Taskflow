import { describe, expect, it } from 'vitest';
import {
  formatDeadline,
  fromDateAndTimeInputs,
  isTaskDueSoon,
  isTaskOverdue,
  isTaskToday,
  isTaskUpcoming,
  toDateAndTimeInputs,
} from './dateUtils';

describe('dateUtils', () => {
  const fixedNow = new Date(2026, 11, 10, 12, 0, 0); // Dec 10, 2026 12:00 local

  it('identifies overdue incomplete tasks accurately', () => {
    const overdueTask = {
      is_completed: false,
      due_date: new Date(2026, 11, 10, 10, 0, 0).toISOString(),
    };
    const completedOverdueTask = {
      is_completed: true,
      due_date: new Date(2026, 11, 9, 10, 0, 0).toISOString(),
    };
    const futureTask = {
      is_completed: false,
      due_date: new Date(2026, 11, 10, 18, 0, 0).toISOString(),
    };

    expect(isTaskOverdue(overdueTask, fixedNow)).toBe(true);
    expect(isTaskOverdue(completedOverdueTask, fixedNow)).toBe(false);
    expect(isTaskOverdue(futureTask, fixedNow)).toBe(false);
  });

  it('identifies today and upcoming tasks cleanly without day overlap', () => {
    const todayTask = {
      is_completed: false,
      due_date: new Date(2026, 11, 10, 20, 0, 0).toISOString(),
    };
    const tomorrowTask = {
      is_completed: false,
      due_date: new Date(2026, 11, 11, 9, 0, 0).toISOString(),
    };

    expect(isTaskToday(todayTask, fixedNow)).toBe(true);
    expect(isTaskUpcoming(todayTask, fixedNow)).toBe(false);

    expect(isTaskToday(tomorrowTask, fixedNow)).toBe(false);
    expect(isTaskUpcoming(tomorrowTask, fixedNow)).toBe(true);
  });

  it('detects tasks due soon within the configured reminder window', () => {
    const inTwoHours = {
      is_completed: false,
      due_date: new Date(2026, 11, 10, 14, 0, 0).toISOString(),
    };
    const inThreeDays = {
      is_completed: false,
      due_date: new Date(2026, 11, 13, 12, 0, 0).toISOString(),
    };

    expect(isTaskDueSoon(inTwoHours, 24, fixedNow)).toBe(true);
    expect(isTaskDueSoon(inThreeDays, 24, fixedNow)).toBe(false);
  });

  it('round-trips date and time inputs cleanly and defaults omitted time to 23:59', () => {
    const iso = fromDateAndTimeInputs('2026-12-15', '');
    expect(iso).toBeTruthy();
    const parts = toDateAndTimeInputs(iso);
    expect(parts).toEqual({ date: '2026-12-15', time: '23:59' });
  });

  it('formats relative deadlines for Today and Tomorrow', () => {
    const todayIso = new Date(2026, 11, 10, 17, 30, 0).toISOString();
    const tomorrowIso = new Date(2026, 11, 11, 9, 15, 0).toISOString();

    expect(formatDeadline(todayIso, fixedNow)).toContain('Today,');
    expect(formatDeadline(tomorrowIso, fixedNow)).toContain('Tomorrow,');
  });
});
