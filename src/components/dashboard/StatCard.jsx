export default function StatCard({
  label,
  value,
  icon: Icon,
  accentClass = 'text-[#22C55E] bg-[#22C55E]/15 border-[#22C55E]/25',
  onClick,
  highlight = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left w-full rounded-2xl p-4 sm:p-5 border transition-all duration-200 cursor-pointer ${
        highlight
          ? 'bg-red-950/20 border-red-500/35 hover:border-red-400/60'
          : 'bg-[#172438] border-white/10 hover:border-[#22C55E]/35 hover:-translate-y-0.5'
      } shadow-sm`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
          {label}
        </span>
        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${accentClass}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-[#F8FAFC] mt-3 tabular-nums">{value}</p>
    </button>
  );
}
