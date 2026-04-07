type DashboardStatsCardProps = {
  label: string;
  value: string;
  helper: string;
};

export function DashboardStatsCard({
  label,
  value,
  helper,
}: DashboardStatsCardProps) {
  return (
    <article className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-lg shadow-slate-200/60 backdrop-blur">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-4 text-4xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm text-emerald-700">{helper}</p>
    </article>
  );
}
