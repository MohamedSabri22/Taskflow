import { CheckCircle2, Database, KeyRound, Terminal } from 'lucide-react';

export default function SupabaseSetupNotice() {
  return (
    <div className="min-h-screen bg-[#0B1220] text-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[#111C2E] border border-white/10 rounded-2xl shadow-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/30 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-[#22C55E]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">TaskFlow — Supabase Setup Required</h1>
            <p className="text-sm text-[#94A3B8]">
              Connect your Supabase project to enable authentication and persistent task storage.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-[#172438] border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#86EFAC] mb-2">
              <Database className="w-4 h-4" />
              <span>1. Run the Database Schema</span>
            </div>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              Open your Supabase project&apos;s <strong className="text-[#F8FAFC]">SQL Editor</strong> and execute the contents of{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#0B1220] text-[#86EFAC]">supabase/schema.sql</code> to create the{' '}
              <code className="text-[#F8FAFC]">profiles</code>, <code className="text-[#F8FAFC]">categories</code>, and{' '}
              <code className="text-[#F8FAFC]">tasks</code> tables with Row Level Security.
            </p>
          </div>

          <div className="bg-[#172438] border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#86EFAC] mb-2">
              <KeyRound className="w-4 h-4" />
              <span>2. Configure Environment Variables</span>
            </div>
            <p className="text-xs sm:text-sm text-[#94A3B8] mb-3">
              Copy <code className="px-1.5 py-0.5 rounded bg-[#0B1220] text-[#86EFAC]">.env.example</code> to{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#0B1220] text-[#86EFAC]">.env</code> (or set them in Vercel Project Settings):
            </p>
            <pre className="bg-[#0B1220] border border-white/10 rounded-lg p-3 text-xs text-[#F8FAFC] overflow-x-auto">
{`VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key`}
            </pre>
          </div>

          <div className="bg-[#172438] border border-white/10 rounded-xl p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#86EFAC] mb-2">
              <Terminal className="w-4 h-4" />
              <span>3. Restart the Dev Server</span>
            </div>
            <p className="text-xs sm:text-sm text-[#94A3B8]">
              After saving <code className="text-[#F8FAFC]">.env</code>, restart Vite with{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#0B1220] text-[#86EFAC]">npm run dev</code> and refresh this page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
