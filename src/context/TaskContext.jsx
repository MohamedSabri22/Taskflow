import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { DEFAULT_CATEGORIES } from '../utils/taskUtils';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const { user, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const ensureDefaultCategories = useCallback(async (userId, existingCategories) => {
    if (!supabase || !userId) return existingCategories;

    const existingNames = new Set(existingCategories.map((c) => c.name.toLowerCase()));
    const missing = DEFAULT_CATEGORIES.filter((def) => !existingNames.has(def.name.toLowerCase()));

    if (missing.length === 0) return existingCategories;

    const rowsToInsert = missing.map((def) => ({
      user_id: userId,
      name: def.name,
      color: def.color,
      is_default: true,
    }));

    const { data, error: insertErr } = await supabase
      .from('categories')
      .insert(rowsToInsert)
      .select();

    if (insertErr) {
      console.error('Could not seed default categories:', insertErr.message);
      return existingCategories;
    }

    return [...existingCategories, ...(data || [])];
  }, []);

  const fetchData = useCallback(async () => {
    if (!isConfigured || !supabase || !user) {
      setTasks([]);
      setCategories([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [tasksRes, categoriesRes] = await Promise.all([
        supabase
          .from('tasks')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('categories')
          .select('*')
          .eq('user_id', user.id)
          .order('is_default', { ascending: false })
          .order('created_at', { ascending: true }),
      ]);

      if (tasksRes.error) throw tasksRes.error;
      if (categoriesRes.error) throw categoriesRes.error;

      const hydratedCategories = await ensureDefaultCategories(
        user.id,
        categoriesRes.data || []
      );

      setTasks(tasksRes.data || []);
      setCategories(hydratedCategories);
    } catch (err) {
      console.error('Failed to load workspace data:', err);
      setError(err.message || 'Failed to load your tasks.');
      showToast({
        title: 'Sync error',
        message: err.message || 'Unable to load tasks from Supabase.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [ensureDefaultCategories, isConfigured, showToast, user]);

  useEffect(() => {
    if (user) {
      fetchData();
    } else {
      setTasks([]);
      setCategories([]);
    }
  }, [fetchData, user]);

  const createTask = useCallback(
    async ({ title, description = '', priority = 'medium', due_date = null, category_id = null }) => {
      if (!supabase || !user) throw new Error('You must be signed in.');

      const payload = {
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        priority,
        due_date: due_date || null,
        category_id: category_id || null,
        is_completed: false,
        completed_at: null,
      };

      const { data, error: insertError } = await supabase
        .from('tasks')
        .insert(payload)
        .select()
        .single();

      if (insertError) throw insertError;

      setTasks((prev) => [data, ...prev]);
      showToast({
        title: 'Task created',
        message: `"${data.title}" added to your list.`,
        type: 'success',
      });
      return data;
    },
    [showToast, user]
  );

  const updateTask = useCallback(
    async (taskId, updates) => {
      if (!supabase || !user) throw new Error('You must be signed in.');

      const cleanUpdates = { ...updates };
      if (typeof cleanUpdates.title === 'string') {
        cleanUpdates.title = cleanUpdates.title.trim();
      }
      if (typeof cleanUpdates.description === 'string') {
        cleanUpdates.description = cleanUpdates.description.trim();
      }
      if ('category_id' in cleanUpdates && !cleanUpdates.category_id) {
        cleanUpdates.category_id = null;
      }
      if ('due_date' in cleanUpdates && !cleanUpdates.due_date) {
        cleanUpdates.due_date = null;
      }

      const { data, error: updateError } = await supabase
        .from('tasks')
        .update(cleanUpdates)
        .eq('id', taskId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setTasks((prev) => prev.map((t) => (t.id === taskId ? data : t)));
      showToast({
        title: 'Task updated',
        message: `"${data.title}" changes saved.`,
        type: 'success',
      });
      return data;
    },
    [showToast, user]
  );

  const toggleTaskCompletion = useCallback(
    async (task) => {
      if (!supabase || !user) throw new Error('You must be signed in.');
      const nextCompleted = !task.is_completed;
      const completedAt = nextCompleted ? new Date().toISOString() : null;

      // Optimistic update
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id
            ? { ...t, is_completed: nextCompleted, completed_at: completedAt }
            : t
        )
      );

      const { data, error: updateError } = await supabase
        .from('tasks')
        .update({ is_completed: nextCompleted, completed_at: completedAt })
        .eq('id', task.id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) {
        // Revert optimistic state
        setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
        showToast({
          title: 'Could not update task',
          message: updateError.message,
          type: 'error',
        });
        throw updateError;
      }

      setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
      showToast({
        title: nextCompleted ? 'Task completed' : 'Task reopened',
        message: `"${data.title}" marked as ${nextCompleted ? 'completed' : 'pending'}.`,
        type: nextCompleted ? 'success' : 'info',
      });
      return data;
    },
    [showToast, user]
  );

  const restoreTask = useCallback(
    async (taskSnapshot) => {
      if (!supabase || !user || !taskSnapshot) return;

      const restorePayload = {
        id: taskSnapshot.id,
        user_id: user.id,
        category_id: taskSnapshot.category_id || null,
        title: taskSnapshot.title,
        description: taskSnapshot.description || '',
        priority: taskSnapshot.priority || 'medium',
        due_date: taskSnapshot.due_date || null,
        is_completed: Boolean(taskSnapshot.is_completed),
        completed_at: taskSnapshot.completed_at || null,
        created_at: taskSnapshot.created_at,
      };

      const { data, error: restoreError } = await supabase
        .from('tasks')
        .upsert(restorePayload, { onConflict: 'id' })
        .select()
        .single();

      if (restoreError) {
        showToast({
          title: 'Undo failed',
          message: restoreError.message,
          type: 'error',
        });
        return;
      }

      setTasks((prev) => {
        if (prev.some((t) => t.id === data.id)) return prev;
        return [data, ...prev];
      });

      showToast({
        title: 'Task restored',
        message: `"${data.title}" has been restored.`,
        type: 'success',
      });
    },
    [showToast, user]
  );

  const deleteTask = useCallback(
    async (task) => {
      if (!supabase || !user) throw new Error('You must be signed in.');

      const snapshot = { ...task };

      // Optimistically remove
      setTasks((prev) => prev.filter((t) => t.id !== task.id));

      const { error: deleteError } = await supabase
        .from('tasks')
        .delete()
        .eq('id', task.id)
        .eq('user_id', user.id);

      if (deleteError) {
        setTasks((prev) => [snapshot, ...prev]);
        showToast({
          title: 'Delete failed',
          message: deleteError.message,
          type: 'error',
        });
        throw deleteError;
      }

      showToast({
        title: 'Task deleted',
        message: `"${snapshot.title}" was removed.`,
        type: 'info',
        duration: 7500,
        actionLabel: 'Undo',
        onAction: () => restoreTask(snapshot),
      });
    },
    [restoreTask, showToast, user]
  );

  const clearCompletedTasks = useCallback(async () => {
    if (!supabase || !user) throw new Error('You must be signed in.');
    const completedIds = tasks.filter((t) => t.is_completed).map((t) => t.id);
    if (completedIds.length === 0) return;

    const { error: deleteError } = await supabase
      .from('tasks')
      .delete()
      .eq('user_id', user.id)
      .eq('is_completed', true);

    if (deleteError) throw deleteError;

    setTasks((prev) => prev.filter((t) => !t.is_completed));
    showToast({
      title: 'Cleared completed tasks',
      message: `Removed ${completedIds.length} completed task${completedIds.length > 1 ? 's' : ''}.`,
      type: 'success',
    });
  }, [showToast, tasks, user]);

  const createCategory = useCallback(
    async ({ name, color }) => {
      if (!supabase || !user) throw new Error('You must be signed in.');

      const { data, error: insertError } = await supabase
        .from('categories')
        .insert({
          user_id: user.id,
          name: name.trim(),
          color,
          is_default: false,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      setCategories((prev) => [...prev, data]);
      showToast({
        title: 'Category created',
        message: `"${data.name}" is now available.`,
        type: 'success',
      });
      return data;
    },
    [showToast, user]
  );

  const updateCategory = useCallback(
    async (categoryId, { name, color }) => {
      if (!supabase || !user) throw new Error('You must be signed in.');

      const { data, error: updateError } = await supabase
        .from('categories')
        .update({
          name: name.trim(),
          color,
        })
        .eq('id', categoryId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setCategories((prev) => prev.map((c) => (c.id === categoryId ? data : c)));
      showToast({
        title: 'Category updated',
        message: `"${data.name}" saved.`,
        type: 'success',
      });
      return data;
    },
    [showToast, user]
  );

  const deleteCategory = useCallback(
    async (category) => {
      if (!supabase || !user) throw new Error('You must be signed in.');
      if (category.is_default) {
        throw new Error('Default categories cannot be deleted.');
      }

      const { error: deleteError } = await supabase
        .from('categories')
        .delete()
        .eq('id', category.id)
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      setTasks((prev) =>
        prev.map((t) => (t.category_id === category.id ? { ...t, category_id: null } : t))
      );

      showToast({
        title: 'Category deleted',
        message: `"${category.name}" was removed. Associated tasks remain uncategorized.`,
        type: 'info',
      });
    },
    [showToast, user]
  );

  const value = {
    tasks,
    categories,
    loading,
    error,
    refreshData: fetchData,
    createTask,
    updateTask,
    toggleTaskCompletion,
    deleteTask,
    restoreTask,
    clearCompletedTasks,
    createCategory,
    updateCategory,
    deleteCategory,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return ctx;
}
