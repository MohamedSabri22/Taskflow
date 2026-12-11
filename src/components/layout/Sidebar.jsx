import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Settings,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'all', label: 'All Tasks', icon: ListTodo },
  { id: 'today', label: 'Today', icon: CalendarDays },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock },
  { id: 'completed', label: 'Completed', icon: CheckSquare },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeView,
  onSelectView,
  stats,
  categories,
  tasks,
  activeCategoryFilter,
  onQuickCategoryFilter,
  userProfile,
  userEmail,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}) {
  const countsByNav = {
    all: stats.total,
    today: stats.today,
    upcoming: stats.upcoming,
    completed: stats.completed,
    categories: categories.length,
  };

  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    onCloseMobile();
  };

  const displayName = userProfile?.full_name || userEmail?.split('@')[0] || 'User';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#111C2E] border-r border-white/10 w-68">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/35 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-[#22C55E]" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-[#F8FAFC] block leading-none">
              TaskFlow
            </span>
            <span className="text-[11px] text-[#94A3B8]">Productivity Hub</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden text-[#94A3B8] hover:text-[#F8FAFC] p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Sidebar Navigation">
        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]/80">
            Workspace
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const count = countsByNav[item.id];

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#22C55E]/15 text-[#86EFAC] border border-[#22C55E]/30 shadow-sm'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 ${isActive ? 'text-[#22C55E]' : 'text-[#94A3B8]'}`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {typeof count === 'number' && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          isActive
                            ? 'bg-[#22C55E]/20 text-[#86EFAC]'
                            : 'bg-[#0B1220] text-[#94A3B8]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Category Quick Filters */}
        {categories.length > 0 && (
          <div>
            <div className="px-3 mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]/80">
                Categories
              </p>
              <button
                type="button"
                onClick={() => handleNavClick('categories')}
                className="text-[11px] text-[#86EFAC] hover:text-[#22C55E] font-medium cursor-pointer"
              >
                Manage
              </button>
            </div>
            <ul className="space-y-1">
              {categories.map((cat) => {
                const count = tasks.filter((t) => t.category_id === cat.id).length;
                const isSelected = activeView === 'all' && activeCategoryFilter === cat.id;

                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onQuickCategoryFilter(cat.id);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#172438] text-[#F8FAFC] border border-white/10'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="text-xs text-[#94A3B8]">{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <div className="bg-[#172438] border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#22C55E]/20 border border-[#22C55E]/30 flex items-center justify-center text-xs font-bold text-[#86EFAC] shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F8FAFC] truncate">{displayName}</p>
              <p className="text-xs text-[#94A3B8] truncate">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="p-2 rounded-lg text-[#94A3B8] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
