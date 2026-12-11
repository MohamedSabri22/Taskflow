import { useState, useRef, useEffect } from 'react';
import {
  AlertTriangle,
  Bell,
  Clock,
  Menu,
  Plus,
  Search,
  X,
} from 'lucide-react';

const VIEW_TITLES = {
  dashboard: 'Dashboard',
  all: 'All Tasks',
  today: "Today's Tasks",
  upcoming: 'Upcoming Tasks',
  completed: 'Completed Tasks',
  categories: 'Categories',
  settings: 'Settings',
};

export default function Header({
  activeView,
  searchQuery,
  onSearchChange,
  onOpenNewTask,
  onOpenMobileMenu,
  alerts,
  permission,
  onRequestPermission,
  onDismissAlert,
  onSelectTaskFromAlert,
}) {
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showSearch = activeView !== 'categories' && activeView !== 'settings';

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0B1220]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-[#111C2E] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-[#F8FAFC] truncate">
          {VIEW_TITLES[activeView] || 'TaskFlow'}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 flex-1 justify-end max-w-2xl">
        {showSearch && (
          <div className="relative flex-1 max-w-xs hidden sm:block">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks by title or description..."
              aria-label="Search tasks"
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#111C2E] border border-white/10 focus:border-[#22C55E] focus:outline-none text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 transition-colors"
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
        )}

        {/* Notifications / Reminders Bell */}
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={() => setBellOpen((prev) => !prev)}
            className="relative p-2.5 rounded-xl bg-[#111C2E] hover:bg-[#172438] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
            aria-label={`Deadline reminders (${alerts.length})`}
          >
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow">
                {alerts.length > 9 ? '9+' : alerts.length}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#172438] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-slide-up">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#F8FAFC]">
                  Deadline Reminders ({alerts.length})
                </span>
                {permission === 'default' && (
                  <button
                    type="button"
                    onClick={onRequestPermission}
                    className="text-xs font-medium text-[#86EFAC] hover:text-[#22C55E] cursor-pointer"
                  >
                    Enable browser alerts
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                {alerts.length === 0 ? (
                  <div className="p-6 text-center text-sm text-[#94A3B8]">
                    You&apos;re all caught up! No overdue or imminent deadlines.
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="px-4 py-3 hover:bg-white/5 transition-colors flex items-start justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTaskFromAlert(alert.task);
                          setBellOpen(false);
                        }}
                        className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        {alert.type === 'overdue' ? (
                          <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#F8FAFC] truncate">
                            {alert.title}
                          </p>
                          <p
                            className={`text-xs mt-0.5 ${
                              alert.type === 'overdue' ? 'text-red-400' : 'text-orange-300'
                            }`}
                          >
                            {alert.detail}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDismissAlert(alert.id)}
                        className="text-[#94A3B8] hover:text-[#F8FAFC] p-1 rounded cursor-pointer"
                        aria-label="Dismiss reminder"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#0B1220] font-semibold text-sm transition-colors cursor-pointer shadow-lg shadow-[#22C55E]/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden xs:inline sm:inline">New Task</span>
        </button>
      </div>
    </header>
  );
}
