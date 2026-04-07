import type { PropsWithChildren } from "react";

export function ShellLayout({ children }: PropsWithChildren) {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl gap-6">
        <aside className="hidden w-72 shrink-0 rounded-[2rem] border border-white/70 bg-slate-950 p-6 text-slate-50 shadow-2xl shadow-slate-300/50 lg:block">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-emerald-300">
              ATS
            </p>
            <h2 className="mt-3 text-2xl font-semibold">RecruitFlow</h2>
          </div>

          <nav className="mt-10 space-y-2 text-sm text-slate-300">
            <a className="block rounded-2xl bg-white/10 px-4 py-3 text-white" href="/">
              Dashboard
            </a>
            <span className="block rounded-2xl px-4 py-3">Candidates</span>
            <span className="block rounded-2xl px-4 py-3">Jobs</span>
            <span className="block rounded-2xl px-4 py-3">Team</span>
          </nav>
        </aside>

        <div className="min-w-0 flex-1 rounded-[2rem] border border-white/70 bg-white/65 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur lg:p-8">
          {children}
        </div>
      </div>
    </main>
  );
}
