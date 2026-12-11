export default function CategoryBadge({ category }) {
  if (!category) return null;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#0B1220]/70 text-[#F8FAFC] border border-white/10"
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: category.color || '#22C55E' }}
      />
      <span className="truncate max-w-[120px]">{category.name}</span>
    </span>
  );
}
