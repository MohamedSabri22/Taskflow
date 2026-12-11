import { useMemo, useState } from 'react';
import { computeTaskStats, filterTasks, sortTasks } from '../utils/taskUtils';

export function useTaskFilters(tasks, now = new Date()) {
  const [navView, setNavView] = useState('dashboard');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(() => computeTaskStats(tasks, now), [tasks, now]);

  const filteredAndSortedTasks = useMemo(() => {
    const filtered = filterTasks(tasks, {
      navView,
      statusFilter,
      priorityFilter,
      categoryFilter,
      searchQuery,
      now,
    });
    return sortTasks(filtered, sortBy);
  }, [tasks, navView, statusFilter, priorityFilter, categoryFilter, searchQuery, sortBy, now]);

  const hasActiveFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  };

  const handleSelectNavView = (nextView) => {
    setNavView(nextView);
    // Reset sub-status filter when switching major sidebar views so views feel clean
    if (nextView === 'today' || nextView === 'upcoming' || nextView === 'completed') {
      setStatusFilter('all');
    }
  };

  return {
    navView,
    setNavView: handleSelectNavView,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    stats,
    filteredTasks: filteredAndSortedTasks,
    hasActiveFilters,
    resetFilters,
  };
}
