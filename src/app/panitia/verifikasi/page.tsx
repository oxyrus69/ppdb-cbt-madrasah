"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Badge, EmptyState, Icon, paths } from "@/components/ui";

const statusTone = (s: string) => (s === "Diverifikasi" ? "emerald" as const : s === "Ditolak" ? "rose" as const : "amber" as const);
const hasilTone = (h: string) => (h === "Lulus" ? "emerald" as const : h === "Tidak Lulus" ? "rose" as const : "slate" as const);

export default function Verifikasi() {
  const router = useRouter(); const [rows, setRows] = useState<any[]>([]); const [filter, setFilter] = useState(""); const [search, setSearch] = useState(""); const [sel, setSel] = useState<any>(null); const [docs, setDocs] = useState<any[]>([]); const [alasan, setAlasan] = useState("");
  const load = async () => { const q = new URLSearchParams(); if (filter) q.set("status", filter); if (search) q.set("search", search); const r = await fetch(`/api/registrations?${q}`); setRows(await r.json()); };
  useEffect(() => { const s = getSession(); if (!s || (s.role !== "Admin" && s.role !== "Panitia PPDB")) { router.push("/login"); return; } load(); }, [router]);
  useEffect(() => { load(); }, [filter]);
  const detail = async (r: any) => { setSel(r); setAlasan(r.alasan || ""); const d = await fetch(`/api/documents?nomor=${r.nomor}`).then((x) => x.json()); setDocs(d); };
  const aksi = async (status: string, hasil?: string) => { await fetch("/api/registrations", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nomor: sel.nomor, status, hasil, alasan }) }); setSel(null); load(); };
  const counts = { total: rows.length, menunggu: rows.filter((r) => r.status === "Menunggu").length, verif: rows.filter((r) => r.status === "Diverifikasi").length, tolak: rows.filter((r) => r.status === "Ditolak").length };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Panitia PPDB</p>
          <h1 className="page-title mt-2">Periksa Berkas</h1>
          <p className="page-sub">Periksa dokumen calon siswa, lalu setujui atau tolak beserta alasannya.</p>
        </div>
        <div className="flex gap-2 text-xs font-bold">
          <span className="rounded-full bg-white px-3 py-1.5 text-slate-600 ring-1 ring-inset ring-slate-200">{counts.total} pendaftar</span>
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-amber-700 ring-1 ring-inset ring-amber-600/20">{counts.menunggu} menunggu</span>
        </div>
      </div>

      <div className="card mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status">
          {[["", "Semua"], ["Menunggu", "Menunggu"], ["Diverifikasi", "Sudah Diperiksa"], ["Ditolak", "Ditolak"]].map(([v, l]) => (
            <button key={v} onClick={() => setFilter(v)} aria-pressed={filter === v} className={`rounded-full px-3.5 py-2 text-xs font-bold transition-all ${filter === v ? "bg-slate-900 text-white shadow-card" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</button>
          ))}
        </div>
        <div className="relative flex-1">
          <Icon d={paths.search} className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <input className="input !pl-10" placeholder="Cari nama / nomor pendaftaran…" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") load(); }} aria-label="Cari nama atau nomor pendaftaran" />
        </div>
        <button onClick={load} className="btn-primary shrink-0"><Icon d={paths.search} className="size-4" /> Cari</button>
      </div>

      <div className="table-wrap mt-4">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="table-head"><tr><th>Nomor</th><th>Nama</th><th>Jalur</th><th>Rapor</th><th>Status</th><th>Hasil</th><th><span className="sr-only">Aksi</span></th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.nomor} className="transition-colors hover:bg-slate-50/70">
                <td className="table-row px-4 py-3.5 font-mono text-xs font-bold text-slate-600">{r.nomor}</td>
                <td className="table-row px-4 py-3.5 font-bold text-slate-800">{r.nama}</td>
                <td className="table-row px-4 py-3.5 text-slate-600">{r.jalur}</td>
                <td className="table-row px-4 py-3.5"><span className="font-mono font-bold text-slate-700">{r.nilaiRapor}</span></td>
                <td className="table-row px-4 py-3.5"><Badge tone={statusTone(r.status)}>{r.status === "Diverifikasi" ? "Sudah Diperiksa" : r.status}</Badge></td>
                <td className="table-row px-4 py-3.5"><Badge tone={hasilTone(r.hasil)}>{r.hasil}</Badge></td>
                <td className="table-row px-4 py-3.5 text-right"><button onClick={() => detail(r)} className="btn-ghost !px-3 !py-1.5 text-xs">Periksa</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <EmptyState title="Tidak ada pendaftar" sub="Coba ubah filter status atau kata kunci pencarian." />}
      </div>

      {sel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in" onClick={() => setSel(null)}>
          <div className="card max-h-[90vh] w-full max-w-lg overflow-auto !rounded-3xl p-6 sm:p-7" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`Detail ${sel.nama}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900">{sel.nama}</h2>
                <p className="mt-0.5 font-mono text-xs font-bold text-brand-700">{sel.nomor}</p>
              </div>
              <button onClick={() => setSel(null)} className="btn-secondary !px-3 !py-1.5 text-xs" aria-label="Tutup detail">Tutup</button>
            </div>
            <dl className="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
              {[["NISN", sel.nisn], ["Tempat / Tgl Lahir", `${sel.tempatLahir}, ${sel.tanggalLahir}`], ["Jenis Kelamin", sel.jenisKelamin], ["Asal Sekolah", sel.asalSekolah], ["No HP", sel.noHp], ["Email", sel.email], ["Jalur", sel.jalur], ["Nilai Rapor", String(sel.nilaiRapor)]].map(([k, v]) => (
                <div key={k}><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">{k}</dt><dd className="mt-0.5 font-semibold text-slate-800 break-words">{v}</dd></div>
              ))}
              <div className="col-span-2"><dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Alamat</dt><dd className="mt-0.5 font-semibold text-slate-800">{sel.alamat}</dd></div>
            </dl>
            <h3 className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"><Icon d={paths.file} className="size-4 text-brand-600" /> Dokumen</h3>
            <ul className="mt-2 space-y-2">
              {docs.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-sm">
                  <span className="font-semibold text-slate-700">{d.jenis}: <span className="font-normal">{d.namaFile}</span></span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">{Math.round(d.ukuran / 1024)} KB</span>
                    {d.url ? (
                      <a href={d.url} target="_blank" rel="noopener noreferrer" className="rounded-full bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700">Lihat berkas</a>
                    ) : (
                      <span className="text-xs text-slate-400">Berkas belum bisa dibuka</span>
                    )}
                  </span>
                </li>
              ))}
              {docs.length === 0 && <li className="rounded-xl border border-dashed border-slate-200 px-3.5 py-3 text-sm text-slate-400">Belum ada dokumen.</li>}
            </ul>
            <label className="mt-6 block">
              <span className="label">Alasan (wajib diisi kalau menolak)</span>
              <input className="input" value={alasan} onChange={(e) => setAlasan(e.target.value)} placeholder="Contoh: Berkas rapor tidak lengkap" />
            </label>
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => aksi("Diverifikasi", "Menunggu")} className="btn-primary flex-1">Setujui</button>
              <button onClick={() => { if (!alasan.trim()) return alert("Isi alasan penolakan dulu."); aksi("Ditolak", "Tidak Lulus"); }} className="btn-danger flex-1">Tolak</button>
              <button onClick={() => aksi("Diverifikasi", "Lulus")} className="btn-secondary flex-1 !text-brand-700">Setujui dan Luluskan</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
