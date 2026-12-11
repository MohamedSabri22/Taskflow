import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatDeadline, formatOverdueDuration, isTaskDueSoon, isTaskOverdue } from '../utils/dateUtils';
import { useToast } from '../context/ToastContext';

export function useReminders({ tasks, profile }) {
  const { showToast } = useToast();
  const [now, setNow] = useState(() => new Date());
  const [dismissedIds, setDismissedIds] = useState(() => new Set());
  const [permission, setPermission] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const browserNotifiedRef = useRef(new Set());
  const inAppToastedRef = useRef(false);

  const reminderHours = profile?.reminder_hours_before ?? 24;
  const browserEnabled = Boolean(profile?.browser_notifications_enabled);

  // Refresh clock every 60s so deadlines and overdue status stay accurate
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const overdueTasks = useMemo(
    () => tasks.filter((t) => isTaskOverdue(t, now)),
    [tasks, now]
  );

  const dueSoonTasks = useMemo(
    () => tasks.filter((t) => !isTaskOverdue(t, now) && isTaskDueSoon(t, reminderHours, now)),
    [tasks, reminderHours, now]
  );

  const activeAlerts = useMemo(() => {
    const overdueAlerts = overdueTasks.map((task) => ({
      id: `overdue-${task.id}`,
      taskId: task.id,
      type: 'overdue',
      title: task.title,
      detail: formatOverdueDuration(task.due_date, now),
      task,
    }));

    const upcomingAlerts = dueSoonTasks.map((task) => ({
      id: `soon-${task.id}`,
      taskId: task.id,
      type: 'upcoming',
      title: task.title,
      detail: `Due ${formatDeadline(task.due_date, now)}`,
      task,
    }));

    return [...overdueAlerts, ...upcomingAlerts].filter((a) => !dismissedIds.has(a.id));
  }, [dismissedIds, dueSoonTasks, now, overdueTasks]);

  const requestBrowserPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    const result = await Notification.requestPermission();
    setPermission(result);
    return result;
  }, []);

  const triggerBrowserNotification = useCallback((title, body, tag) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;

    try {
      new Notification(title, {
        body,
        icon: '/favicon.svg',
        tag,
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  // Trigger browser notifications (when granted & enabled) + initial in-app summary toast
  useEffect(() => {
    if (tasks.length === 0) return;

    const canSendBrowser = browserEnabled && permission === 'granted';

    if (canSendBrowser) {
      for (const task of overdueTasks) {
        const key = `overdue-${task.id}`;
        if (!browserNotifiedRef.current.has(key)) {
          browserNotifiedRef.current.add(key);
          triggerBrowserNotification(
            'TaskFlow: Overdue Task',
            `${task.title} (${formatOverdueDuration(task.due_date, now)})`,
            key
          );
        }
      }

      for (const task of dueSoonTasks) {
        const key = `soon-${task.id}`;
        if (!browserNotifiedRef.current.has(key)) {
          browserNotifiedRef.current.add(key);
          triggerBrowserNotification(
            'TaskFlow: Upcoming Deadline',
            `${task.title} — Due ${formatDeadline(task.due_date, now)}`,
            key
          );
        }
      }
    }

    // In-app fallback notification once per session load if there are urgent tasks
    if (!inAppToastedRef.current && (overdueTasks.length > 0 || dueSoonTasks.length > 0)) {
      inAppToastedRef.current = true;
      const parts = [];
      if (overdueTasks.length > 0) {
        parts.push(`${overdueTasks.length} overdue`);
      }
      if (dueSoonTasks.length > 0) {
        parts.push(`${dueSoonTasks.length} due within ${reminderHours}h`);
      }
      showToast({
        title: 'Deadline Reminder',
        message: `You have ${parts.join(' and ')} task${overdueTasks.length + dueSoonTasks.length > 1 ? 's' : ''}.`,
        type: overdueTasks.length > 0 ? 'warning' : 'info',
        duration: 6000,
      });
    }
  }, [
    browserEnabled,
    dueSoonTasks,
    now,
    overdueTasks,
    permission,
    reminderHours,
    showToast,
    tasks.length,
    triggerBrowserNotification,
  ]);

  const dismissAlert = useCallback((alertId) => {
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.add(alertId);
      return next;
    });
  }, []);

  const dismissAllAlerts = useCallback(() => {
    setDismissedIds((prev) => {
      const next = new Set(prev);
      for (const alert of activeAlerts) {
        next.add(alert.id);
      }
      return next;
    });
  }, [activeAlerts]);

  return {
    now,
    overdueTasks,
    dueSoonTasks,
    activeAlerts,
    permission,
    requestBrowserPermission,
    triggerBrowserNotification,
    dismissAlert,
    dismissAllAlerts,
  };
}
