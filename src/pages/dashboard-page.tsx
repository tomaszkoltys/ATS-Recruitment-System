import { CandidatePipelineCard } from "@/components/data-display/candidate-pipeline-card";
import { DashboardStatsCard } from "@/components/data-display/dashboard-stats-card";
import { ShellLayout } from "@/components/ui/shell-layout";
import { useAuth } from "@/modules/auth/hooks/use-auth";

const stats = [
  { label: "Active candidates", value: "128", helper: "+12 this week" },
  { label: "Open roles", value: "9", helper: "3 urgent hires" },
  { label: "Avg. hiring time", value: "18d", helper: "-2d vs last month" },
];

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <ShellLayout>
      <div className="space-y-8">
        <section className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-700">
            ATS Dashboard
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950">
            Recruitment command center
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Start here with a clean app shell, global state, router and Tailwind
            ready for candidates, jobs, comments and realtime features.
          </p>
          <p className="text-sm font-medium text-slate-700">
            Signed in as {user?.email ?? "unknown user"}
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => (
            <DashboardStatsCard key={stat.label} {...stat} />
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
          <CandidatePipelineCard />
          <div className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-lg shadow-slate-200/60 backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-900">Next steps</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>Connect Supabase client and environment variables.</li>
              <li>Build auth routes and protected layout.</li>
              <li>Create candidates table and job posts module.</li>
            </ul>
          </div>
        </section>
      </div>
    </ShellLayout>
  );
}
