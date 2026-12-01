"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Badge, EmptyState, Icon, paths } from "@/components/ui";

export default function Hasil() {
  const { nomor } = useParams(); const [reg, setReg] = useState<any>(null); const [parts, setParts] = useState<any[]>([]); const [answers, setAnswers] = useState<any[]>([]); const [qs, setQs] = useState<any[]>([]);
  useEffect(() => {
    fetch(`/api/announcement?nomor=${nomor}`).then((r) => r.json()).then((d) => { if (!d.error) setReg(d); });
    fetch(`/api/participants?nomor=${nomor}`).then((r) => r.json()).then(setParts);
    fetch(`/api/answers?nomor=${nomor}`).then((r) => r.json()).then(setAnswers);
    fetch("/api/questions").then((r) => r.json()).then(setQs);
  }, [nomor]);
  const manual = answers.filter((a) => { const q = qs.find((x: any) => x.id === a.questionId); return q && q.tipe !== "PG"; });
  const pg = answers.filter((a) => { const q = qs.find((x: any) => x.id === a.questionId); return q && q.tipe === "PG"; });
  const benar = pg.filter((a) => a.benar).length;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head">
        <p className="eyebrow">Hasil Ujian</p>
        <h1 className="page-title mt-2">Hasil Ujian — <span className="font-mono text-2xl sm:text-3xl">{nomor}</span></h1>
        {reg && (
          <p className="page-sub">
            {reg.nama} · Jalur {reg.jalur} · Status kelulusan:{" "}
            <Badge tone={reg.hasil === "Lulus" ? "emerald" : reg.hasil === "Tidak Lulus" ? "rose" : "amber"}>{reg.hasil}</Badge>
          </p>
        )}
      </div>
      {parts.length === 0 && <div className="card mt-6"><EmptyState title="Belum ada ujian yang diikuti nomor ini" sub="Ikuti jadwal ujian dulu dengan kode ujian dari panitia." /></div>}
      {parts.map((p) => (
        <div key={p.id} className="card mt-4 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-slate-900">Jadwal ujian #{p.sessionId}</p>
            <Badge tone={p.sudahUjian ? "emerald" : "slate"}>{p.sudahUjian ? "Sudah ujian" : "Belum ujian"}</Badge>
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">Nilai Pilihan Ganda</p>
          <p className="mt-1 font-display text-5xl font-extrabold tracking-tight text-slate-900">{p.nilai ?? "-"}</p>
          {pg.length > 0 && <p className="mt-2 text-sm text-slate-500">{benar} dari {pg.length} soal pilihan ganda dijawab benar.</p>}
          {pg.length > 0 && (
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Soal pilihan ganda yang benar" aria-valuenow={benar} aria-valuemin={0} aria-valuemax={pg.length}>
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-teal-500" style={{ width: `${(benar / pg.length) * 100}%` }} />
            </div>
          )}
        </div>
      ))}
      {manual.length > 0 && (
        <div className="mt-4 rounded-2xl bg-amber-50 p-5 ring-1 ring-inset ring-amber-600/15 sm:p-6">
          <p className="flex items-center gap-2 font-bold text-amber-800"><Icon d={paths.alert} className="size-5" /> Menunggu Dinilai Guru ({manual.length} soal)</p>
          <p className="mt-1.5 text-sm text-amber-700">Soal uraian dan pasangkan berikut belum dinilai dan menunggu guru menilai:</p>
          <ul className="mt-3 space-y-2">
            {manual.map((a) => { const q = qs.find((x: any) => x.id === a.questionId); return (
              <li key={a.id} className="rounded-xl bg-white/70 px-4 py-3 text-sm text-slate-700 ring-1 ring-inset ring-amber-600/10">
                <span className="font-semibold text-slate-900">{q?.pertanyaan}</span> — Jawaban: {a.jawaban || "(kosong)"}
              </li>
            ); })}
          </ul>
        </div>
      )}
      <div className="card mt-4 p-6 sm:p-7">
        <h2 className="font-display text-lg font-extrabold tracking-tight text-slate-900">Rincian Jawaban Pilihan Ganda</h2>
        {pg.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Belum ada jawaban pilihan ganda untuk nomor ini.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {answers.map((a) => { const q = qs.find((x: any) => x.id === a.questionId); if (!q || q.tipe !== "PG") return null; return (
              <li key={a.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{q.pertanyaan}</p>
                  <p className="mt-0.5 text-xs text-slate-500">Jawabanmu: <b className="text-slate-700">{a.jawaban || "-"}</b> · Jawaban benar: <b className="text-slate-700">{q.kunci}</b></p>
                </div>
                <Badge tone={a.benar ? "emerald" : "rose"}>{a.benar ? "Benar" : "Salah"}</Badge>
              </li>
            ); })}
          </ul>
        )}
      </div>
      <Link href="/pengumuman" className="mt-6 inline-flex items-center gap-2 font-bold text-brand-700 hover:underline">Cek Pengumuman Kelulusan <Icon d={paths.arrowRight} className="size-4" /></Link>
    </div>
  );
}
