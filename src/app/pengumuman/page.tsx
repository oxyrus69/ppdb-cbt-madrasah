"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge, Icon, paths } from "@/components/ui";

export default function Pengumuman() {
  const [nomor, setNomor] = useState("PPDB-2026-0001"); const [r, setR] = useState<any>(null); const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const cek = async (e: React.FormEvent) => { e.preventDefault(); setErr(""); setR(null); setLoading(true); const res = await fetch(`/api/announcement?nomor=${encodeURIComponent(nomor.trim())}`); const d = await res.json(); setLoading(false); if (!res.ok) setErr(d.error); else setR(d); };
  const tone = r ? (r.hasil === "Lulus" ? "emerald" as const : r.hasil === "Tidak Lulus" ? "rose" as const : "amber" as const) : "slate" as const;
  return (
    <div className="mx-auto max-w-xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head text-center">
        <p className="eyebrow">Pengumuman · 10 Juli 2026</p>
        <h1 className="page-title mt-2">Pengumuman Kelulusan</h1>
        <p className="page-sub mx-auto max-w-md">Masukkan nomor pendaftaran yang tertera di kartu peserta untuk melihat hasil seleksi.</p>
      </div>
      <figure className="mt-6">
        <img src="/images/pengumuman-lulus.webp" alt="Para siswa merayakan kabar kelulusan bersama di halaman sekolah" loading="lazy" className="aspect-[16/9] w-full rounded-3xl object-cover shadow-card ring-1 ring-slate-200/80" />
        <figcaption className="mt-2 text-center text-xs font-semibold text-slate-400">Hasil seleksi diumumkan 10 Juli 2026.</figcaption>
      </figure>
      <form onSubmit={cek} className="card mt-8 p-5 sm:p-6">
        <label htmlFor="nomor" className="label">Nomor Pendaftaran</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input id="nomor" className="input flex-1 font-mono tracking-wide" value={nomor} onChange={(e) => setNomor(e.target.value)} placeholder="PPDB-2026-XXXX" autoComplete="off" />
          <button disabled={loading} className="btn-primary shrink-0">
            {loading ? "Mengecek…" : (<><Icon d={paths.search} className="size-4" /> Cek Hasil</>)}
          </button>
        </div>
        <p className="mt-2.5 text-xs text-slate-400">Contoh nomor yang bisa dicoba: <button type="button" onClick={() => setNomor("PPDB-2026-0001")} className="font-mono font-bold text-brand-700 hover:underline">PPDB-2026-0001</button></p>
      </form>
      {err && (
        <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/15" role="alert">
          <Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> {err}
        </p>
      )}
      {r && (
        <div className="card mt-4 overflow-hidden animate-fade-up">
          <div className={`px-6 py-5 text-center ${r.hasil === "Lulus" ? "bg-gradient-to-r from-brand-600 to-teal-600 text-white" : r.hasil === "Tidak Lulus" ? "bg-rose-600 text-white" : "bg-amber-500 text-white"}`}>
            <p className="text-xs font-bold uppercase tracking-[0.14em] opacity-80">Hasil Seleksi</p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight">{r.hasil === "Lulus" ? "Lulus" : r.hasil === "Tidak Lulus" ? "Tidak Lulus" : "Menunggu"}</p>
          </div>
          <dl className="divide-y divide-slate-100 px-6 py-2 text-sm">
            {[["Nama", r.nama], ["Nomor", r.nomor], ["Jalur", r.jalur], ["Asal Sekolah", r.asalSekolah], ["Status Berkas", r.status === "Diverifikasi" ? "Sudah Diperiksa" : r.status], ["Nilai Rapor", String(r.nilaiRapor)]].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-bold text-slate-800">{k === "Status Berkas" ? <Badge tone={tone}>{v}</Badge> : v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
            <Link href={`/kartu/${r.nomor}`} className="btn-secondary !py-2 text-xs">Lihat Kartu Peserta</Link>
            <Link href="/ujian" className="btn-secondary !py-2 text-xs">Masuk Ujian Online</Link>
          </div>
        </div>
      )}
    </div>
  );
}
