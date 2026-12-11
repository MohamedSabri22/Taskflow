import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import { useReminders } from '../hooks/useReminders';
import { useTaskFilters } from '../hooks/useTaskFilters';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import DashboardOverview from '../components/dashboard/DashboardOverview';
import ReminderBanner from '../components/notifications/ReminderBanner';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskList from '../components/tasks/TaskList';
import TaskFormModal from '../components/tasks/TaskFormModal';
import CategoryManager from '../components/categories/CategoryManager';
import SettingsView from '../components/settings/SettingsView';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function WorkspacePage() {
  const { user, profile, signOut } = useAuth();
  const {
    tasks,
    categories,
    loading,
    createTask,
    updateTask,
    toggleTaskCompletion,
    deleteTask,
    clearCompletedTasks,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useTasks();
  const { showToast } = useToast();

  const {
    now,
    overdueTasks,
    dueSoonTasks,
    activeAlerts,
    permission,
    requestBrowserPermission,
    triggerBrowserNotification,
    dismissAlert,
  } = useReminders({ tasks, profile });

  const {
    navView,
    setNavView,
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
    filteredTasks,
    hasActiveFilters,
    resetFilters,
  } = useTaskFilters(tasks, now);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [confirmClearCompletedOpen, setConfirmClearCompletedOpen] = useState(false);
  const [confirmingAction, setConfirmingAction] = useState(false);

  const categoriesById = useMemo(() => {
    const map = new Map();
    for (const cat of categories) {
      map.set(cat.id, cat);
    }
    return map;
  }, [categories]);

  const userName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'there';

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    if (editingTask) {
      await updateTask(editingTask.id, payload);
    } else {
      await createTask(payload);
    }
  };

  const handleConfirmDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    setConfirmingAction(true);
    try {
      await deleteTask(deleteTaskTarget);
      setDeleteTaskTarget(null);
    } finally {
      setConfirmingAction(false);
    }
  };

  const handleConfirmClearCompleted = async () => {
    setConfirmingAction(true);
    try {
      await clearCompletedTasks();
      setConfirmClearCompletedOpen(false);
    } finally {
      setConfirmingAction(false);
    }
  };

  const handleQuickCategoryFilter = (catId) => {
    setNavView('all');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter(catId);
  };

  const handleFilterShortcut = (nextNav, nextStatus) => {
    setNavView(nextNav);
    setStatusFilter(nextStatus);
  };

  const handleRequestBrowserPermission = async () => {
    const result = await requestBrowserPermission();
    if (result === 'granted') {
      showToast({
        title: 'Browser notifications enabled',
        message: 'You will receive alerts for upcoming and overdue deadlines.',
        type: 'success',
      });
    } else if (result === 'denied') {
      showToast({
        title: 'Permission blocked',
        message: 'In-app deadline reminders remain active as a fallback.',
        type: 'warning',
      });
    }
    return result;
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast({
        title: 'Signed out',
        message: 'See you next time!',
        type: 'info',
      });
    } catch (err) {
      showToast({
        title: 'Sign out failed',
        message: err.message,
        type: 'error',
      });
    }
  };

  const isTaskView =
    navView === 'dashboard' ||
    navView === 'all' ||
    navView === 'today' ||
    navView === 'upcoming' ||
    navView === 'completed';

  return (
    <div className="min-h-screen bg-[#0B1220] text-[#F8FAFC] flex">
      <Sidebar
        activeView={navView}
        onSelectView={setNavView}
        stats={stats}
        categories={categories}
        tasks={tasks}
        activeCategoryFilter={categoryFilter}
        onQuickCategoryFilter={handleQuickCategoryFilter}
        userProfile={profile}
        userEmail={user?.email || ''}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeView={navView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenNewTask={handleOpenNewTask}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          alerts={activeAlerts}
          permission={permission}
          onRequestPermission={handleRequestBrowserPermission}
          onDismissAlert={dismissAlert}
          onSelectTaskFromAlert={(task) => handleOpenEditTask(task)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {isTaskView && !bannerDismissed && (
            <ReminderBanner
              overdueCount={overdueTasks.length}
              dueSoonCount={dueSoonTasks.length}
              permission={permission}
              onEnableBrowserNotifications={handleRequestBrowserPermission}
              onViewOverdue={() => handleFilterShortcut('all', 'overdue')}
              onViewUpcoming={() => handleFilterShortcut('today', 'all')}
              onDismiss={() => setBannerDismissed(true)}
            />
          )}

          {navView === 'dashboard' && (
            <DashboardOverview
              userName={userName}
              stats={stats}
              onSelectFilterShortcut={handleFilterShortcut}
            />
          )}

          {isTaskView && (
            <section className="space-y-4" aria-label="Tasks">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  {navView === 'dashboard' ? 'Your Tasks' : 'Task List'}
                  <span className="ml-2 text-xs font-medium text-[#94A3B8]">
                    ({filteredTasks.length} shown)
                  </span>
                </h2>
              </div>

              <TaskFilters
                navView={navView}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                priorityFilter={priorityFilter}
                onPriorityChange={setPriorityFilter}
                categoryFilter={categoryFilter}
                onCategoryChange={setCategoryFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                categories={categories}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={resetFilters}
                completedCount={stats.completed}
                onRequestClearCompleted={() => setConfirmClearCompletedOpen(true)}
              />

              <TaskList
                tasks={filteredTasks}
                categoriesById={categoriesById}
                loading={loading}
                now={now}
                hasActiveFilters={hasActiveFilters}
                onToggleComplete={toggleTaskCompletion}
                onEdit={handleOpenEditTask}
                onRequestDelete={setDeleteTaskTarget}
                onOpenNewTask={handleOpenNewTask}
                onResetFilters={resetFilters}
              />
            </section>
          )}

          {navView === 'categories' && (
            <CategoryManager
              categories={categories}
              tasks={tasks}
              onCreateCategory={createCategory}
              onUpdateCategory={updateCategory}
              onDeleteCategory={deleteCategory}
              onFilterByCategory={handleQuickCategoryFilter}
            />
          )}

          {navView === 'settings' && (
            <SettingsView
              permission={permission}
              onRequestPermission={handleRequestBrowserPermission}
              onSendTestNotification={() =>
                triggerBrowserNotification(
                  'TaskFlow Test Notification',
                  'Deadline alerts are working properly!',
                  'taskflow-test'
                )
              }
            />
          )}
        </main>
      </div>

      {/* Add / Edit Task Modal */}
      <TaskFormModal
        open={taskModalOpen}
        taskToEdit={editingTask}
        categories={categories}
        onSave={handleSaveTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
      />

      {/* Delete Task Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTaskTarget)}
        title="Delete Task?"
        message={`Are you sure you want to delete "${deleteTaskTarget?.title}"? You can undo this briefly from the notification bar.`}
        confirmLabel="Delete Task"
        loading={confirmingAction}
        onConfirm={handleConfirmDeleteTask}
        onCancel={() => setDeleteTaskTarget(null)}
      />

      {/* Clear Completed Tasks Confirmation */}
      <ConfirmDialog
        open={confirmClearCompletedOpen}
        title="Clear All Completed Tasks?"
        message={`This will permanently delete ${stats.completed} completed task${
          stats.completed === 1 ? '' : 's'
        }. This action cannot be undone.`}
        confirmLabel="Clear Completed"
        loading={confirmingAction}
        onConfirm={handleConfirmClearCompleted}
        onCancel={() => setConfirmClearCompletedOpen(false)}
      />
    </div>
  );
}
