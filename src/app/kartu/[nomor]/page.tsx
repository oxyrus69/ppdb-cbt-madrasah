"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Badge, Icon, LogoMark, paths } from "@/components/ui";

export default function Kartu() {
  const { nomor } = useParams(); const [r, setR] = useState<any>(null); const [err, setErr] = useState("");
  useEffect(() => { fetch(`/api/announcement?nomor=${nomor}`).then((x) => x.json()).then((d) => d.error ? setErr(d.error) : setR(d)); }, [nomor]);
  if (err) return (
    <div className="mx-auto max-w-xl px-4 py-10 animate-fade-up sm:px-6">
      <p className="flex items-start gap-2.5 rounded-2xl bg-rose-50 px-4 py-3.5 text-sm font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/15" role="alert"><Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> {err}</p>
      <Link href="/daftar" className="mt-4 inline-block font-bold text-brand-700 hover:underline">Kembali ke pendaftaran</Link>
    </div>
  );
  if (!r) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <span className="mx-auto block size-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-slate-500">Sebentar, sedang memuat…</p>
    </div>
  );
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="card overflow-hidden !rounded-3xl">
        <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-teal-600 px-7 py-6 text-white sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-teal-100">Kartu Peserta</p>
              <p className="mt-1 font-display text-2xl font-extrabold tracking-tight">PPDB 2026</p>
              <p className="mt-0.5 text-sm text-teal-100">Madrasah — Tahun Ajaran 2026/2027</p>
            </div>
            <LogoMark className="size-11 shrink-0 !bg-white/15 !shadow-none ring-1 ring-inset ring-white/30" />
          </div>
        </div>
        <div className="px-7 py-6 sm:px-8">
          <div className="rounded-2xl bg-slate-50 px-5 py-4 text-center ring-1 ring-inset ring-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Nomor Pendaftaran</p>
            <p className="mt-1 font-mono text-2xl font-extrabold tracking-wider text-slate-900 sm:text-3xl">{r.nomor}</p>
            <div className="mx-auto mt-3 h-10 max-w-xs bg-[repeating-linear-gradient(90deg,#0f172a_0_2px,transparent_2px_5px,#0f172a_5px_6px,transparent_6px_10px)]" aria-hidden="true" />
            <p className="mt-2 text-[11px] text-slate-400">Simpan nomor ini untuk cek kelulusan dan masuk ujian online.</p>
          </div>
          <dl className="mt-6 grid grid-cols-1 gap-x-4 gap-y-4 text-sm sm:grid-cols-2">
            {[["Nama", r.nama], ["NISN", r.nisn], ["Jalur", r.jalur], ["Asal Sekolah", r.asalSekolah], ["Tempat / Tgl Lahir", `${r.tempatLahir}, ${r.tanggalLahir}`], ["Nilai Rapor", String(r.nilaiRapor)]].map(([k, v]) => (
              <div key={k}><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">{k}</dt><dd className="mt-0.5 font-bold text-slate-800">{v}</dd></div>
            ))}
            <div><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Status Berkas</dt><dd className="mt-1"><Badge tone={r.status === "Diverifikasi" ? "emerald" : r.status === "Ditolak" ? "rose" : "amber"}>{r.status === "Diverifikasi" ? "Sudah Diperiksa" : r.status}</Badge></dd></div>
          </dl>
          <p className="mt-6 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 ring-1 ring-inset ring-amber-600/15">
            <Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> Bawa kartu ini saat ujian dan tunjukkan nomor pendaftaran kepada pengawas.
          </p>
        </div>
      </div>
      <div className="no-print mt-5 flex flex-wrap gap-2">
        <button onClick={() => window.print()} className="btn-primary"><Icon d={paths.printer} className="size-4" /> Cetak Kartu</button>
        <Link href="/pengumuman" className="btn-secondary">Cek Kelulusan</Link>
        <Link href="/ujian" className="btn-secondary">Masuk Ujian</Link>
      </div>
    </div>
  );
}
