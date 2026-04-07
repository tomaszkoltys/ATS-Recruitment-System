const pipeline = [
  { label: "New", value: 42, color: "bg-sky-500" },
  { label: "Screening", value: 31, color: "bg-amber-500" },
  { label: "Interview", value: 24, color: "bg-violet-500" },
  { label: "Offer", value: 7, color: "bg-emerald-500" },
];

export function CandidatePipelineCard() {
  return (
    <section className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-lg shadow-slate-200/60 backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Pipeline snapshot</h2>
          <p className="text-sm text-slate-600">
            Simple placeholder for kanban and analytics modules.
          </p>
        </div>
        <span className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white">
          Live view
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {pipeline.map((stage) => (
          <article
            key={stage.label}
            className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className={`h-2 w-16 rounded-full ${stage.color}`} />
            <p className="mt-4 text-sm text-slate-500">{stage.label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">
              {stage.value}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
