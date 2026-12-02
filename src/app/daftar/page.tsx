"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, paths } from "@/components/ui";

export default function Daftar() {
  const router = useRouter();
  const [f, setF] = useState({ nama: "", nisn: "", tempatLahir: "", tanggalLahir: "", jenisKelamin: "Laki-laki", alamat: "", asalSekolah: "", noHp: "", email: "", jalur: "Reguler", nilaiRapor: "" });
  const [kk, setKk] = useState<File | null>(null); const [rapor, setRapor] = useState<File | null>(null);
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  const cekBerkas = (file: File | null) => {
    if (!file) return "";
    const akhiran = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["pdf", "jpg", "jpeg", "png"].includes(akhiran)) return "Berkas harus PDF, JPG, atau PNG.";
    if (file.size > 5 * 1024 * 1024) return "Ukuran berkas maksimal 5 MB.";
    return "";
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (!/^\d{10}$/.test(f.nisn)) return setErr("NISN harus 10 angka. Periksa lagi nomornya.");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr("Alamat email tidak benar. Periksa lagi penulisannya.");
    if (!/^08\d{8,11}$/.test(f.noHp)) return setErr("Nomor HP harus diawali 08 dan berisi 10–13 angka.");
    if (f.nilaiRapor === "" || Number(f.nilaiRapor) < 0 || Number(f.nilaiRapor) > 100) return setErr("Nilai rapor harus 0-100");
    const errBerkas = cekBerkas(kk) || cekBerkas(rapor);
    if (errBerkas) return setErr(errBerkas);
    setLoading(true);
    const form = new FormData();
    Object.entries({ ...f, nilaiRapor: String(Number(f.nilaiRapor)) }).forEach(([k, v]) => form.append(k, v));
    if (kk) form.append("kk", kk);
    if (rapor) form.append("rapor", rapor);
    const res = await fetch("/api/registrations", { method: "POST", body: form });
    const data = await res.json(); setLoading(false);
    if (!res.ok) return setErr(data.error || "Pendaftaran tidak bisa disimpan. Coba lagi.");
    router.push(`/kartu/${data.nomor}`);
  };
  const required = [f.nama, f.nisn, f.tempatLahir, f.tanggalLahir, f.asalSekolah, f.nilaiRapor, f.noHp, f.email, f.alamat];
  const filled = required.filter(Boolean).length;
  const pct = Math.round((filled / required.length) * 100);
  const field = (label: string, hint?: string) => (
    <span className="block">
      <span className="label">{label}</span>
      {hint && <span className="mb-1 block text-xs text-slate-400">{hint}</span>}
    </span>
  );
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head">
        <p className="eyebrow">PPDB 2026 · Gelombang 1</p>
        <h1 className="page-title mt-2">Formulir Pendaftaran</h1>
        <p className="page-sub">Isi data diri dan unggah berkas. Nomor pendaftaran dibuat otomatis setelah data tersimpan.</p>
      </div>

      <figure className="mt-6">
        <img src="/images/daftar-bersama.webp" alt="Seorang ibu membantu anaknya mendaftar lewat HP di rumah" loading="lazy" className="aspect-[16/9] w-full rounded-3xl object-cover shadow-card ring-1 ring-slate-200/80" />
        <figcaption className="mt-2 text-center text-xs font-semibold text-slate-400">Pendaftaran bisa diisi bersama orang tua dari rumah, lewat HP.</figcaption>
      </figure>

      {/* Step indicator */}
      <div className="card mt-6 p-5" aria-label="Kemajuan pengisian">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
          <span className="text-brand-700">1 · Isi data diri dan berkas</span>
          <span className="text-slate-400">2 · Kartu peserta</span>
          <span className="ml-auto text-slate-500">{filled}/{required.length} terisi · {pct}%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-teal-500 transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <form onSubmit={submit} className="card mt-4 p-6 sm:p-8">
        {err && (
          <p className="mb-5 flex items-start gap-2.5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/15" role="alert">
            <Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> {err}
          </p>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">{field("Nama Lengkap *")}<input id="nama" required className="input" value={f.nama} onChange={(e) => set("nama", e.target.value)} placeholder="Nama sesuai akta / rapor" autoComplete="name" /></label>
          <label className="block">{field("NISN *", "Nomor Induk Siswa Nasional (NISN), 10 angka")}<input id="nisn" required inputMode="numeric" className="input font-mono" value={f.nisn} onChange={(e) => set("nisn", e.target.value)} placeholder="0012345678" /></label>
          <label className="block">{field("Tempat Lahir *")}<input id="tempatLahir" required className="input" value={f.tempatLahir} onChange={(e) => set("tempatLahir", e.target.value)} placeholder="Kota kelahiran" /></label>
          <label className="block">{field("Tanggal Lahir *")}<input id="tanggalLahir" required type="date" className="input" value={f.tanggalLahir} onChange={(e) => set("tanggalLahir", e.target.value)} /></label>
          <label className="block">{field("Jenis Kelamin")}<select id="jenisKelamin" className="input" value={f.jenisKelamin} onChange={(e) => set("jenisKelamin", e.target.value)}><option>Laki-laki</option><option>Perempuan</option></select></label>
          <label className="block">{field("Jalur Pendaftaran *")}<select id="jalur" className="input" value={f.jalur} onChange={(e) => set("jalur", e.target.value)}><option>Prestasi</option><option>Reguler</option><option>Afirmasi</option></select></label>
          <label className="block">{field("Asal SMP/MTs *")}<input id="asalSekolah" required className="input" value={f.asalSekolah} onChange={(e) => set("asalSekolah", e.target.value)} placeholder="Nama sekolah asal" /></label>
          <label className="block">{field("Nilai Rapor *", "Nilai 0 sampai 100")}<input id="nilaiRapor" required type="number" min="0" max="100" step="0.1" className="input" value={f.nilaiRapor} onChange={(e) => set("nilaiRapor", e.target.value)} placeholder="88.5" /></label>
          <label className="block">{field("No HP *", "Diawali 08, 10–13 angka")}<input id="noHp" required className="input" value={f.noHp} onChange={(e) => set("noHp", e.target.value)} placeholder="08xxxxxxxxxx" autoComplete="tel" /></label>
          <label className="block">{field("Email *")}<input id="email" required type="email" className="input" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="nama@email.com" autoComplete="email" /></label>
        </div>
        <label className="mt-5 block">{field("Alamat Lengkap *")}<textarea id="alamat" required rows={3} className="input resize-y" value={f.alamat} onChange={(e) => set("alamat", e.target.value)} placeholder="Jalan, RT/RW, kelurahan, kecamatan, kota" /></label>

        <div className="mt-6 border-t border-slate-100 pt-6">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Berkas yang Diunggah</p>
          <p className="mt-1 text-sm text-slate-500">PDF atau gambar (JPG/PNG), maksimal 5 MB tiap berkas.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Kartu Keluarga (KK)</span>
              <span className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-3.5 py-3 transition hover:border-brand-400 hover:bg-brand-50/40">
                <Icon d={paths.file} className="size-5 shrink-0 text-slate-400" />
                <span className="min-w-0 flex-1 truncate text-sm text-slate-600">{kk ? `${kk.name} (${Math.round(kk.size / 1024)} KB)` : "Pilih file KK…"}</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => setKk(e.target.files?.[0] || null)} />
              </span>
            </label>
            <label className="block">
              <span className="label">Rapor</span>
              <span className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-3.5 py-3 transition hover:border-brand-400 hover:bg-brand-50/40">
                <Icon d={paths.file} className="size-5 shrink-0 text-slate-400" />
                <span className="min-w-0 flex-1 truncate text-sm text-slate-600">{rapor ? `${rapor.name} (${Math.round(rapor.size / 1024)} KB)` : "Pilih file rapor…"}</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => setRapor(e.target.files?.[0] || null)} />
              </span>
            </label>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">Berkas asli dikirim ke sekolah dan hanya bisa dibuka panitia.</p>
        </div>

        <button disabled={loading} className="btn-primary mt-7 w-full !py-3.5 !text-[15px]">
          {loading ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              Menyimpan pendaftaran…
            </>
          ) : (
            <>Daftar &amp; Buat Kartu Peserta <Icon d={paths.arrowRight} className="size-4" /></>
          )}
        </button>
        <p className="mt-3 text-center text-xs text-slate-400">Dengan mendaftar, kamu menyetujui data di atas diperiksa panitia PPDB.</p>
      </form>
    </div>
  );
}
