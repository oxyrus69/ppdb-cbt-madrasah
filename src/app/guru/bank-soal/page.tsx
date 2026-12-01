"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Badge, EmptyState, Icon, paths } from "@/components/ui";

const empty = { mapel: "Matematika", tipe: "PG", pertanyaan: "", opsi: ["", "", "", ""], kunci: "A", pasangan: [{ kiri: "", kanan: "" }], kesulitan: "Sedang", kisiKisi: "", mediaUrl: "" };
const diffTone = (d: string) => (d === "Sulit" ? "rose" as const : d === "Mudah" ? "emerald" as const : "amber" as const);
/** Nama jenis soal yang ditampilkan. Nilai di data tetap "PG"/"Essay"/"Menjodohkan". */
const tipeLabel = (t: string) => (t === "PG" ? "Pilihan Ganda" : t === "Essay" ? "Uraian" : t === "Menjodohkan" ? "Pasangkan" : t);

export default function BankSoal() {
  const router = useRouter(); const [rows, setRows] = useState<any[]>([]); const [fMapel, setFMapel] = useState(""); const [fTipe, setFTipe] = useState(""); const [form, setForm] = useState<any>(empty); const [editId, setEditId] = useState<number | null>(null); const [msg, setMsg] = useState("");
  const load = async () => { const q = new URLSearchParams(); if (fMapel) q.set("mapel", fMapel); if (fTipe) q.set("tipe", fTipe); setRows(await fetch(`/api/questions?${q}`).then((r) => r.json())); };
  useEffect(() => { const s = getSession(); if (!s || (s.role !== "Admin" && s.role !== "Guru")) { router.push("/login"); return; } load(); }, [router]);
  useEffect(() => { load(); }, [fMapel, fTipe]);
  const submit = async (e: React.FormEvent) => { e.preventDefault();
    const payload = { ...form, opsi: form.tipe === "PG" ? form.opsi.filter((x: string) => x.trim()) : [], pasangan: form.tipe === "Menjodohkan" ? form.pasangan.filter((p: any) => p.kiri.trim()) : [], kunci: form.tipe === "PG" ? form.kunci : form.tipe === "Menjodohkan" ? form.pasangan.map((p: any) => `${p.kiri}-${p.kanan}`).join(";") : form.kunci };
    const res = await fetch(editId ? `/api/questions/${editId}` : "/api/questions", { method: editId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!res.ok) return setMsg("Soal tidak bisa disimpan. Coba lagi."); setMsg(editId ? "Soal diperbarui." : "Soal ditambahkan."); setForm(empty); setEditId(null); load(); };
  const hapus = async (id: number) => { if (!confirm("Hapus soal ini?")) return; await fetch(`/api/questions/${id}`, { method: "DELETE" }); load(); };
  const edit = (r: any) => { setForm({ mapel: r.mapel, tipe: r.tipe, pertanyaan: r.pertanyaan, opsi: r.opsi?.length ? [...r.opsi, "", "", "", ""].slice(0, 4) : ["", "", "", ""], kunci: r.kunci, pasangan: r.pasangan?.length ? r.pasangan : [{ kiri: "", kanan: "" }], kesulitan: r.kesulitan, kisiKisi: r.kisiKisi, mediaUrl: r.mediaUrl }); setEditId(r.id); window.scrollTo({ top: 0, behavior: "smooth" }); };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Guru · Kumpulan Soal</p>
          <h1 className="page-title mt-2">Kumpulan Soal</h1>
          <p className="page-sub">Buat soal pilihan ganda, uraian, dan pasangkan. Tulis juga materi yang diujikan dan tambahkan gambar atau suara bila perlu.</p>
        </div>
        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-600 ring-1 ring-inset ring-slate-200">{rows.length} soal ditampilkan</span>
      </div>
      {msg && <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15" role="status"><Icon d={paths.check} className="mt-0.5 size-4 shrink-0" /> {msg}</p>}
      <form onSubmit={submit} className="card mt-5 p-6 sm:p-7">
        <p className="flex items-center gap-2 font-bold text-slate-900">
          <Icon d={paths.book} className="size-5 text-brand-600" />
          {editId ? `Ubah Soal #${editId}` : "Tambah Soal Baru"}
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div><label htmlFor="mapel-soal" className="label">Mata Pelajaran</label><select id="mapel-soal" className="input" value={form.mapel} onChange={(e) => setForm({ ...form, mapel: e.target.value })}>{["Matematika", "Bahasa Indonesia", "IPA", "PAI", "Bahasa Inggris"].map((m) => <option key={m}>{m}</option>)}</select></div>
          <div><label htmlFor="tipe-soal" className="label">Jenis Soal</label><select id="tipe-soal" className="input" value={form.tipe} onChange={(e) => setForm({ ...form, tipe: e.target.value })}><option value="PG">Pilihan Ganda</option><option value="Essay">Uraian</option><option value="Menjodohkan">Pasangkan</option></select></div>
          <div><label htmlFor="kesulitan-soal" className="label">Tingkat Kesulitan</label><select id="kesulitan-soal" className="input" value={form.kesulitan} onChange={(e) => setForm({ ...form, kesulitan: e.target.value })}><option>Mudah</option><option>Sedang</option><option>Sulit</option></select></div>
        </div>
        <div className="mt-5"><label htmlFor="pertanyaan" className="label">Pertanyaan *</label><textarea id="pertanyaan" required rows={3} className="input resize-y" placeholder="Tulis pertanyaan di sini…" value={form.pertanyaan} onChange={(e) => setForm({ ...form, pertanyaan: e.target.value })} /></div>
        {form.tipe === "PG" && (
          <div className="mt-5">
            <p className="label">Opsi Jawaban</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {form.opsi.map((o: string, i: number) => (
                <label key={i} className="flex items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-extrabold text-slate-600">{String.fromCharCode(65 + i)}</span>
                  <input className="input" value={o} onChange={(e) => { const o2 = [...form.opsi]; o2[i] = e.target.value; setForm({ ...form, opsi: o2 }); }} placeholder={`Opsi ${String.fromCharCode(65 + i)}`} aria-label={`Opsi ${String.fromCharCode(65 + i)}`} />
                </label>
              ))}
            </div>
            <div className="mt-4 max-w-xs"><label htmlFor="kunci-pg" className="label">Jawaban Benar</label><select id="kunci-pg" className="input" value={form.kunci} onChange={(e) => setForm({ ...form, kunci: e.target.value })}>{["A", "B", "C", "D"].map((k) => <option key={k}>{k}</option>)}</select></div>
          </div>
        )}
        {form.tipe === "Essay" && (
          <div className="mt-5"><label htmlFor="kunci-essay" className="label">Jawaban acuan untuk dinilai guru</label><textarea id="kunci-essay" rows={3} className="input resize-y" value={form.kunci} onChange={(e) => setForm({ ...form, kunci: e.target.value })} placeholder="Tulis jawaban yang benar di sini" /></div>
        )}
        {form.tipe === "Menjodohkan" && (
          <div className="mt-5">
            <p className="label">Pasangan Soal dan Jawaban</p>
            <div className="space-y-2.5">
              {form.pasangan.map((p: any, i: number) => (
                <div key={i} className="flex items-center gap-2">
                  <input className="input" placeholder="Soal" value={p.kiri} onChange={(e) => { const ps = [...form.pasangan]; ps[i] = { ...ps[i], kiri: e.target.value }; setForm({ ...form, pasangan: ps }); }} aria-label={`Pasangan ${i + 1}: soal`} />
                  <Icon d={paths.arrowRight} className="size-4 shrink-0 text-slate-400" />
                  <input className="input" placeholder="Jawaban" value={p.kanan} onChange={(e) => { const ps = [...form.pasangan]; ps[i] = { ...ps[i], kanan: e.target.value }; setForm({ ...form, pasangan: ps }); }} aria-label={`Pasangan ${i + 1}: jawaban`} />
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setForm({ ...form, pasangan: [...form.pasangan, { kiri: "", kanan: "" }] })} className="btn-ghost mt-2 !px-2 text-xs">+ Tambah pasangan</button>
          </div>
        )}
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="kisi" className="label">Materi yang Diujikan</label><input id="kisi" className="input" placeholder="Contoh: Operasi hitung campuran" value={form.kisiKisi} onChange={(e) => setForm({ ...form, kisiKisi: e.target.value })} /></div>
          <div><label htmlFor="media" className="label">Tautan gambar / suara (boleh dikosongkan)</label><input id="media" className="input" placeholder="https://…" value={form.mediaUrl} onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })} /></div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button className="btn-primary">{editId ? "Simpan Perubahan" : "Tambah Soal"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }} className="btn-secondary">Batal</button>}
        </div>
      </form>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <select className="input !w-auto" value={fMapel} onChange={(e) => setFMapel(e.target.value)} aria-label="Filter mata pelajaran"><option value="">Semua Mata Pelajaran</option>{["Matematika", "Bahasa Indonesia", "IPA", "PAI"].map((m) => <option key={m}>{m}</option>)}</select>
        <select className="input !w-auto" value={fTipe} onChange={(e) => setFTipe(e.target.value)} aria-label="Filter tipe soal"><option value="">Semua Jenis Soal</option><option value="PG">Pilihan Ganda</option><option value="Essay">Uraian</option><option value="Menjodohkan">Pasangkan</option></select>
      </div>
      <div className="mt-4 space-y-3">
        {rows.length === 0 && <div className="card"><EmptyState title="Belum ada soal" sub="Tambah soal pertama dari formulir di atas, atau ubah filter." /></div>}
        {rows.map((r) => (
          <article key={r.id} className="card card-hover p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="emerald">{r.mapel}</Badge>
                  <Badge tone="slate">{tipeLabel(r.tipe)}</Badge>
                  <Badge tone={diffTone(r.kesulitan)}>{r.kesulitan}</Badge>
                </div>
                <p className="mt-3 font-bold leading-relaxed text-slate-900">{r.pertanyaan}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">Materi yang diujikan: {r.kisiKisi || "-"} · Jawaban acuan: {r.kunci || "-"} {r.mediaUrl && <>· Gambar / suara: <a className="font-bold text-brand-700 hover:underline" href={r.mediaUrl} target="_blank" rel="noreferrer">{r.mediaUrl}</a></>}</p>
                {r.tipe === "PG" && <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.opsi?.map((o: string, i: number) => `${String.fromCharCode(65 + i)}. ${o}`).join("   ")} </p>}
              </div>
              <div className="flex shrink-0 gap-2">
                <button onClick={() => edit(r)} className="btn-secondary !px-3.5 !py-2 text-xs">Edit</button>
                <button onClick={() => hapus(r.id)} className="btn-danger !px-3.5 !py-2 text-xs">Hapus</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
