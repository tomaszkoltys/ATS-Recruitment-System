import type { PropsWithChildren } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/modules/auth/hooks/use-auth";

export function ShellLayout({ children }: PropsWithChildren) {
  const navigate = useNavigate();
  const { signOut, user } = useAuth();

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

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
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/70 bg-white/70 px-5 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">
                Workspace
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {user?.email ?? "No active user"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white"
            >
              Sign out
            </button>
          </div>

          {children}
        </div>
      </div>
    </main>
  );
}
