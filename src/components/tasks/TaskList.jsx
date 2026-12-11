import { CheckCircle2 } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import LoadingSpinner from '../common/LoadingSpinner';
import TaskCard from './TaskCard';

export default function TaskList({
  tasks,
  categoriesById,
  loading,
  now,
  hasActiveFilters,
  onToggleComplete,
  onEdit,
  onRequestDelete,
  onOpenNewTask,
  onResetFilters,
}) {
  if (loading) {
    return <LoadingSpinner label="Loading your tasks..." />;
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title={hasActiveFilters ? 'No matching tasks' : 'Your task list is empty'}
        description={
          hasActiveFilters
            ? 'Try adjusting your search query or clearing your active filters.'
            : 'Create your first task to start tracking priorities, categories, and deadlines.'
        }
        actionLabel="Create Task"
        onAction={onOpenNewTask}
        secondaryLabel={hasActiveFilters ? 'Reset Filters' : undefined}
        onSecondaryAction={hasActiveFilters ? onResetFilters : undefined}
      />
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          category={task.category_id ? categoriesById.get(task.category_id) : null}
          now={now}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onRequestDelete={onRequestDelete}
        />
      ))}
    </div>
  );
}
