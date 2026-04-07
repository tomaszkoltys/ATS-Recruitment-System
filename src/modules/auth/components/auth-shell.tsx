import type { PropsWithChildren } from "react";
import { Link } from "react-router-dom";

type AuthShellProps = PropsWithChildren<{
  title: string;
  description: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkTo: string;
}>;

export function AuthShell({
  title,
  description,
  footerText,
  footerLinkLabel,
  footerLinkTo,
  children,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-50">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8 backdrop-blur lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-emerald-300">
            RecruitFlow ATS
          </p>
          <h1 className="mt-6 max-w-lg text-4xl font-semibold tracking-tight text-white">
            Manage your recruitment pipeline from one clean workspace.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Start with authentication, then add job posts, candidates, notes,
            file uploads and realtime collaboration.
          </p>
        </section>

        <section className="rounded-[2rem] bg-white p-8 text-slate-950 shadow-2xl shadow-black/20 lg:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-emerald-700">
            Access
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-3 text-sm text-slate-600">{description}</p>

          <div className="mt-8">{children}</div>

          <p className="mt-6 text-sm text-slate-600">
            {footerText}{" "}
            <Link className="font-semibold text-slate-950 underline" to={footerLinkTo}>
              {footerLinkLabel}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
