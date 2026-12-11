import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#0B1220] flex flex-col items-center justify-center gap-3 text-[#94A3B8]">
        <div className="w-11 h-11 rounded-2xl bg-[#172438] border border-white/10 flex items-center justify-center shadow-lg">
          <Loader2 className="w-5 h-5 text-[#22C55E] animate-spin" />
        </div>
        <p className="text-sm font-medium">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-10 text-[#94A3B8]">
      <Loader2 className="w-5 h-5 text-[#22C55E] animate-spin" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
