"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Badge, EmptyState, Icon, paths } from "@/components/ui";

export default function SesiUjian() {
  const router = useRouter(); const [sesi, setSesi] = useState<any[]>([]); const [verif, setVerif] = useState<any[]>([]); const [parts, setParts] = useState<Record<number, any[]>>({});
  const [form, setForm] = useState({ nama: "", mapel: "Seleksi Masuk", tanggal: "2026-06-15", durasiMenit: 90, token: "", status: "Aktif" });
  const [map, setMap] = useState<Record<number, string>>({}); const [msg, setMsg] = useState("");
  const load = async () => { const s = await fetch("/api/sessions").then((r) => r.json()); setSesi(s); setVerif(await fetch("/api/registrations?status=Diverifikasi").then((r) => r.json())); const p: any = {}; for (const x of s) p[x.id] = await fetch(`/api/participants?sessionId=${x.id}`).then((r) => r.json()); setParts(p); };
  useEffect(() => { const s = getSession(); if (!s || (s.role !== "Admin" && s.role !== "Panitia PPDB")) { router.push("/login"); return; } load(); }, [router]);
  const genToken = () => setForm({ ...form, token: "UJIAN" + Math.random().toString(36).slice(2, 8).toUpperCase() });
  const submit = async (e: React.FormEvent) => { e.preventDefault(); const res = await fetch("/api/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); if (!res.ok) { setMsg((await res.json()).error || "Tidak bisa menyimpan. Coba lagi."); return; } setMsg("Jadwal ujian sudah dibuat."); setForm({ nama: "", mapel: "Seleksi Masuk", tanggal: "2026-06-15", durasiMenit: 90, token: "", status: "Aktif" }); load(); };
  const toggle = async (s: any) => { await fetch(`/api/sessions/${s.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: s.status === "Aktif" ? "Selesai" : "Aktif" }) }); load(); };
  const hapus = async (id: number) => { if (!confirm("Hapus jadwal ujian ini?")) return; await fetch(`/api/sessions/${id}`, { method: "DELETE" }); load(); };
  const tambahPeserta = async (sid: number) => { const nomor = map[sid]; if (!nomor) return; const res = await fetch("/api/participants", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: sid, nomorPendaftaran: nomor }) }); const d = await res.json(); if (!res.ok) setMsg(d.error); else { setMsg("Peserta sudah ditambahkan."); load(); } };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head">
        <p className="eyebrow">Panitia PPDB</p>
        <h1 className="page-title mt-2">Jadwal Ujian</h1>
        <p className="page-sub">Atur jadwal dan kode ujian, lalu masukkan peserta ke setiap jadwal ujian. Hanya pendaftar yang berkasnya sudah diperiksa yang bisa dimasukkan.</p>
      </div>
      {msg && <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15" role="status"><Icon d={paths.check} className="mt-0.5 size-4 shrink-0" /> {msg}</p>}
      <form onSubmit={submit} className="card mt-5 p-6 sm:p-7">
        <p className="flex items-center gap-2 font-bold text-slate-900"><Icon d={paths.calendar} className="size-5 text-brand-600" /> Buat Jadwal Ujian Baru</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="nama-sesi" className="label">Nama Jadwal Ujian *</label><input id="nama-sesi" required className="input" placeholder="Contoh: Seleksi Masuk Gelombang 2" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} /></div>
          <div><label htmlFor="mapel-sesi" className="label">Jenis Ujian</label><select id="mapel-sesi" className="input" value={form.mapel} onChange={(e) => setForm({ ...form, mapel: e.target.value })}><option>Seleksi Masuk</option><option>PAS Semester Ganjil</option><option>Matematika</option><option>Bahasa Indonesia</option><option>IPA</option><option>PAI</option></select></div>
          <div><label htmlFor="tanggal-sesi" className="label">Tanggal *</label><input id="tanggal-sesi" required type="date" className="input" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} /></div>
          <div><label htmlFor="durasi-sesi" className="label">Lama ujian (menit) *</label><input id="durasi-sesi" required type="number" min="10" className="input" placeholder="90" value={form.durasiMenit} onChange={(e) => setForm({ ...form, durasiMenit: Number(e.target.value) })} /></div>
          <div>
            <label htmlFor="token-sesi" className="label">Kode Ujian *</label>
            <div className="flex gap-2">
              <input id="token-sesi" required className="input flex-1 font-mono uppercase" placeholder="Contoh: UJIAN123" value={form.token} onChange={(e) => setForm({ ...form, token: e.target.value })} />
              <button type="button" onClick={genToken} className="btn-secondary shrink-0">Buat Kode Acak</button>
            </div>
          </div>
          <div><label htmlFor="status-sesi" className="label">Status</label><select id="status-sesi" className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Aktif</option><option>Selesai</option></select></div>
        </div>
        <button className="btn-primary mt-6">Buat Jadwal Ujian</button>
      </form>
      <div className="mt-6 space-y-4">
        {sesi.length === 0 && <div className="card"><EmptyState title="Belum ada jadwal ujian" sub="Buat jadwal ujian pertama dari formulir di atas." /></div>}
        {sesi.map((s) => (
          <article key={s.id} className="card card-hover p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900">{s.nama}</h3>
                  <Badge tone={s.status === "Aktif" ? "emerald" : "slate"}>{s.status}</Badge>
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5"><Icon d={paths.book} className="size-4" /> {s.mapel}</span>
                  <span className="inline-flex items-center gap-1.5"><Icon d={paths.calendar} className="size-4" /> {s.tanggal}</span>
                  <span className="inline-flex items-center gap-1.5"><Icon d={paths.clock} className="size-4" /> {s.durasiMenit} menit</span>
                  <span>Kode ujian: <b className="font-mono text-slate-700">{s.token}</b></span>
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggle(s)} className="btn-secondary !px-3.5 !py-2 text-xs">{s.status === "Aktif" ? "Tutup Jadwal" : "Buka Jadwal"}</button>
                <button onClick={() => hapus(s.id)} className="btn-danger !px-3.5 !py-2 text-xs">Hapus</button>
              </div>
            </div>
            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="text-sm font-bold text-slate-800">Peserta ({(parts[s.id] || []).length})</p>
              {(parts[s.id] || []).length === 0 ? (
                <p className="mt-1.5 text-sm text-slate-400">Belum ada peserta di jadwal ujian ini.</p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(parts[s.id] || []).map((p: any) => (
                    <span key={p.nomorPendaftaran} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-inset ring-slate-500/10">
                      {p.nama} <span className="font-mono font-semibold text-slate-500">({p.nomorPendaftaran}{p.nilai != null ? ` · Nilai ${p.nilai}` : ""})</span>
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <select className="input flex-1" value={map[s.id] || ""} onChange={(e) => setMap({ ...map, [s.id]: e.target.value })} aria-label={`Pilih pendaftar yang berkasnya sudah diperiksa untuk ${s.nama}`}>
                  <option value="">— Pilih pendaftar yang berkasnya sudah diperiksa —</option>
                  {verif.map((v) => <option key={v.nomor} value={v.nomor}>{v.nama} ({v.nomor})</option>)}
                </select>
                <button onClick={() => tambahPeserta(s.id)} className="btn-primary shrink-0">Tambah Peserta</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
