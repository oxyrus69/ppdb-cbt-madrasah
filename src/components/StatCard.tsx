import type { ReactNode } from "react";

export default function StatCard({ label, value, sub, icon, tone = "emerald" }: { label: string; value: string | number; sub?: string; icon?: ReactNode; tone?: "emerald" | "amber" | "sky" | "rose" }) {
  const tones: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    sky: "bg-sky-50 text-sky-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="card card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
        {icon && <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>{icon}</span>}
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs leading-relaxed text-slate-400">{sub}</p>}
    </div>
  );
}
