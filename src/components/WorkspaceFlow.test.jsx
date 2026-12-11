import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import TaskFormModal from './tasks/TaskFormModal';
import TaskCard from './tasks/TaskCard';
import DashboardOverview from './dashboard/DashboardOverview';
import CategoryManager from './categories/CategoryManager';
import ToastContainer from './common/ToastContainer';
import { ToastProvider, useToast } from '../context/ToastContext';

const categories = [
  { id: 'cat-1', name: 'Work', color: '#3B82F6', is_default: true },
  { id: 'cat-2', name: 'Fitness', color: '#22C55E', is_default: false },
];

describe('TaskFlow UI components', () => {
  it('validates and submits new tasks in TaskFormModal', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <TaskFormModal
        open={true}
        taskToEdit={null}
        categories={categories}
        onSave={onSave}
        onClose={onClose}
      />
    );

    // Submit empty title should show validation error
    fireEvent.click(screen.getByRole('button', { name: /create task/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Task title is required.');
    expect(onSave).not.toHaveBeenCalled();

    // Fill fields and submit
    fireEvent.change(screen.getByLabelText(/task title/i), {
      target: { value: 'Ship TaskFlow v1' },
    });
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'Verify Vercel build and RLS policies' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'High' }));
    fireEvent.click(screen.getByRole('button', { name: /create task/i }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Ship TaskFlow v1',
          description: 'Verify Vercel build and RLS policies',
          priority: 'high',
          category_id: 'cat-1',
        })
      );
    });
  });

  it('highlights overdue tasks and supports toggle, edit, and delete actions in TaskCard', () => {
    const fixedNow = new Date(2026, 11, 10, 12, 0, 0);
    const overdueTask = {
      id: 't1',
      title: 'Overdue report',
      description: 'Needs immediate attention',
      priority: 'high',
      category_id: 'cat-1',
      due_date: new Date(2026, 11, 9, 10, 0, 0).toISOString(),
      is_completed: false,
      created_at: '2026-12-01T10:00:00.000Z',
    };

    const onToggleComplete = vi.fn();
    const onEdit = vi.fn();
    const onRequestDelete = vi.fn();

    render(
      <TaskCard
        task={overdueTask}
        category={categories[0]}
        now={fixedNow}
        onToggleComplete={onToggleComplete}
        onEdit={onEdit}
        onRequestDelete={onRequestDelete}
      />
    );

    expect(screen.getByText('Overdue report')).toBeInTheDocument();
    expect(screen.getByText(/1d overdue/i)).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Work')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/mark "Overdue report" as completed/i));
    expect(onToggleComplete).toHaveBeenCalledWith(overdueTask);

    fireEvent.click(screen.getByLabelText(/edit "Overdue report"/i));
    expect(onEdit).toHaveBeenCalledWith(overdueTask);

    fireEvent.click(screen.getByLabelText(/delete "Overdue report"/i));
    expect(onRequestDelete).toHaveBeenCalledWith(overdueTask);
  });

  it('renders DashboardOverview metrics and progress bar', () => {
    render(
      <DashboardOverview
        userName="Alex"
        stats={{
          total: 10,
          completed: 7,
          pending: 3,
          overdue: 1,
          today: 2,
          upcoming: 1,
          completionRate: 70,
        }}
        onSelectFilterShortcut={vi.fn()}
      />
    );

    expect(screen.getByText(/Welcome back, Alex/i)).toBeInTheDocument();
    expect(screen.getByText('70%')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '70');
  });

  it('allows deleting custom categories while protecting default categories', () => {
    render(
      <CategoryManager
        categories={categories}
        tasks={[]}
        onCreateCategory={vi.fn()}
        onUpdateCategory={vi.fn()}
        onDeleteCategory={vi.fn()}
        onFilterByCategory={vi.fn()}
      />
    );

    expect(screen.getByText('Default')).toBeInTheDocument();
    expect(screen.queryByLabelText('Delete category Work')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Delete category Fitness')).toBeInTheDocument();
  });

  it('executes Undo callback from ToastContainer', async () => {
    const undoSpy = vi.fn();

    function Trigger() {
      const { showToast } = useToast();
      return (
        <button
          type="button"
          onClick={() =>
            showToast({
              title: 'Task deleted',
              message: 'Removed task',
              type: 'info',
              actionLabel: 'Undo',
              onAction: undoSpy,
            })
          }
        >
          Trigger Delete Toast
        </button>
      );
    }

    render(
      <ToastProvider>
        <Trigger />
        <ToastContainer />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Trigger Delete Toast'));
    const undoBtn = await screen.findByRole('button', { name: /undo/i });
    fireEvent.click(undoBtn);
    expect(undoSpy).toHaveBeenCalledTimes(1);
  });
});
