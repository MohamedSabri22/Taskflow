import { ArrowUpDown, Filter, RotateCcw, Search, Trash2, X } from 'lucide-react';

export default function TaskFilters({
  navView,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  categoryFilter,
  onCategoryChange,
  sortBy,
  onSortChange,
  searchQuery,
  onSearchChange,
  categories,
  hasActiveFilters,
  onResetFilters,
  completedCount,
  onRequestClearCompleted,
}) {
  const showStatusSelect = navView === 'dashboard' || navView === 'all';

  return (
    <div className="bg-[#111C2E] border border-white/10 rounded-2xl p-3.5 sm:p-4 space-y-3">
      {/* Mobile Search */}
      <div className="relative sm:hidden">
        <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks by title or description..."
          aria-label="Search tasks"
          className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mr-1">
            <Filter className="w-3.5 h-3.5 text-[#22C55E]" />
            Filters
          </span>

          {showStatusSelect && (
            <select
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-1.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-xs sm:text-sm text-[#F8FAFC] cursor-pointer"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="today">Today&apos;s Tasks</option>
              <option value="upcoming">Upcoming Tasks</option>
              <option value="overdue">Overdue Tasks</option>
            </select>
          )}

          <select
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
            aria-label="Filter by priority"
            className="px-3 py-1.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-xs sm:text-sm text-[#F8FAFC] cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-1.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-xs sm:text-sm text-[#F8FAFC] cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
            <option value="uncategorized">Uncategorized</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-[#86EFAC] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#94A3B8]" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort tasks"
              className="px-3 py-1.5 rounded-xl bg-[#0B1220] border border-white/10 focus:border-[#22C55E] focus:outline-none text-xs sm:text-sm text-[#F8FAFC] cursor-pointer"
            >
              <option value="created_at">Recently Created</option>
              <option value="priority">Priority (High to Low)</option>
              <option value="due_date">Due Date (Earliest First)</option>
              <option value="alphabetical">Alphabetical (A–Z)</option>
            </select>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={onRequestClearCompleted}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/25 text-xs font-medium transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Completed ({completedCount})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
