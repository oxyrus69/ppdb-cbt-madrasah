"use client";
import { Icon, paths } from "@/components/ui";

export default function Timer({ seconds }: { seconds: number }) {
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  const low = seconds < 300;
  return (
    <span className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-base font-bold tabular-nums ring-1 ring-inset ${low ? "bg-rose-50 text-rose-700 ring-rose-600/20" : "bg-brand-50 text-brand-700 ring-brand-600/20"}`}>
      <Icon d={paths.clock} className="size-4" />
      {p(h)}:{p(m)}:{p(s)}
    </span>
  );
}
