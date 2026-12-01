"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Icon, paths } from "@/components/ui";

export default function UjianMasuk() {
  const router = useRouter(); const [sesi, setSesi] = useState<any[]>([]); const [nomor, setNomor] = useState("PPDB-2026-0001"); const [token, setToken] = useState("CBT2026"); const [err, setErr] = useState("");
  useEffect(() => { fetch("/api/sessions").then((r) => r.json()).then(setSesi); }, []);
  const masuk = async (e: React.FormEvent) => { e.preventDefault(); setErr("");
    const s = sesi.find((x) => x.token === token.trim());
    if (!s) return setErr("Kode ujian tidak ditemukan. Coba lagi atau tanya panitia.");
    if (s.status !== "Aktif") return setErr("Jadwal ujian ini sudah selesai. Tanya panitia untuk jadwal berikutnya.");
    const parts = await fetch(`/api/participants?sessionId=${s.id}`).then((r) => r.json());
    if (!parts.some((p: any) => p.nomorPendaftaran === nomor.trim())) return setErr("Nomor pendaftaran belum masuk ke jadwal ujian ini. Minta panitia memasukkanmu ke jadwal ujian.");
    router.push(`/ujian/${s.id}?nomor=${encodeURIComponent(nomor.trim())}`);
  };
  return (
    <div className="mx-auto max-w-xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-teal-600 text-white shadow-soft">
          <Icon d={paths.book} className="size-6" />
        </span>
        <h1 className="page-title mt-4">Ruang Ujian Online</h1>
        <p className="page-sub mx-auto max-w-md">Masukkan nomor pendaftaran dan kode ujian. Jawabanmu tersimpan otomatis di perangkat ini, aman walau internet putus.</p>
      </div>
      <form onSubmit={masuk} className="card mt-8 space-y-5 p-6 sm:p-7">
        {err && <p className="flex items-start gap-2.5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/15" role="alert"><Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> {err}</p>}
        <div>
          <label htmlFor="nomor" className="label">Nomor Pendaftaran</label>
          <input id="nomor" required className="input font-mono" value={nomor} onChange={(e) => setNomor(e.target.value)} placeholder="PPDB-2026-0001" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="token" className="label">Kode Ujian</label>
          <input id="token" required className="input font-mono uppercase" value={token} onChange={(e) => setToken(e.target.value)} placeholder="CBT2026" autoComplete="off" />
          <p className="mt-2 text-xs text-slate-400">Kode ujian diberikan panitia atau pengawas sebelum ujian dimulai.</p>
        </div>
        <button className="btn-primary w-full !py-3.5 !text-[15px]">Mulai Ujian <Icon d={paths.arrowRight} className="size-4" /></button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
          <Icon d={paths.wifiOff} className="size-3.5" /> Jawabanmu tersimpan di perangkat ini dan terkirim otomatis saat internet menyala.
        </p>
      </form>
      <div className="card mt-4 p-6">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Icon d={paths.calendar} className="size-4 text-brand-600" /> Jadwal Ujian yang Tersedia
        </p>
        {sesi.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Belum ada jadwal ujian.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {sesi.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">{s.nama}</p>
                  <p className="text-xs text-slate-500">{s.mapel} · {s.tanggal} · {s.durasiMenit} menit</p>
                </div>
                <Badge tone={s.status === "Aktif" ? "emerald" : "slate"}>{s.status}</Badge>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs leading-relaxed text-brand-800 ring-1 ring-inset ring-brand-600/10">
          Kode ujian contoh: <b className="font-mono">CBT2026</b> (Ujian Masuk Gelombang 1, 90 menit) dan <b className="font-mono">PAS2026</b> (Ujian Akhir Semester Ganjil, 120 menit).
        </p>
      </div>
    </div>
  );
}
