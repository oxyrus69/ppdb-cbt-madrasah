"use client";
import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Timer from "@/components/Timer";
import { idbSave, idbGet, idbDelete } from "@/lib/idb";
import { Badge, Icon, paths } from "@/components/ui";

/** Nama jenis soal yang ditampilkan ke siswa. Nilai di data tetap "PG"/"Essay"/"Menjodohkan". */
const tipeLabel = (t: string) => (t === "PG" ? "Pilihan Ganda" : t === "Essay" ? "Uraian" : t === "Menjodohkan" ? "Pasangkan" : t);

export default function Ujian() {
  const { id } = useParams(); const sp = useSearchParams(); const router = useRouter();
  const nomor = sp.get("nomor") || "";
  const [sesi, setSesi] = useState<any>(null); const [soal, setSoal] = useState<any[]>([]);
  const [idx, setIdx] = useState(0); const [jawab, setJawab] = useState<Record<number, string>>({});
  const [ragu, setRagu] = useState<Record<number, boolean>>({});
  const [sisa, setSisa] = useState(0); const [online, setOnline] = useState(true);
  const [status, setStatus] = useState("Sebentar, sedang memuat soal…"); const [done, setDone] = useState(false);
  const submitted = useRef(false);
  const key = `ujian_${id}_${nomor}`;

  useEffect(() => { const up = () => setOnline(navigator.onLine); setOnline(navigator.onLine); window.addEventListener("online", up); window.addEventListener("offline", up); return () => { window.removeEventListener("online", up); window.removeEventListener("offline", up); }; }, []);
  useEffect(() => {
    (async () => {
      const s = await fetch(`/api/sessions?id=${id}`).then((r) => r.json());
      if (!s?.length) { setStatus("Jadwal ujian tidak ditemukan. Coba lagi atau tanya panitia."); return; }
      setSesi(s[0]); setSisa(s[0].durasiMenit * 60);
      const all = await fetch("/api/questions").then((r) => r.json());
      const filtered = all.filter((q: any) => s[0].mapel === "Seleksi Masuk" || s[0].mapel === "PAS Semester Ganjil" ? true : q.mapel === s[0].mapel);
      setSoal(filtered); setStatus("");
      const saved: any = await idbGet(key);
      if (saved) { setJawab(saved.jawab || {}); setRagu(saved.ragu || {}); if (saved.sisa) setSisa(saved.sisa); }
    })();
  }, [id]);
  useEffect(() => { if (!sesi || done) return; const t = setInterval(() => setSisa((v) => { if (v <= 1) { clearInterval(t); submit(true); return 0; } return v - 1; }), 1000); return () => clearInterval(t); }, [sesi, done]);
  useEffect(() => { if (soal.length) idbSave(key, { jawab, ragu, sisa }); }, [jawab, ragu]);

  const setJ = (qid: number, val: string) => setJawab((p) => ({ ...p, [qid]: val }));
  const submit = async (otomatis = false) => {
    if (submitted.current) return; submitted.current = true;
    const answers = soal.map((q) => ({ questionId: q.id, jawaban: jawab[q.id] || "" }));
    try {
      const res = await fetch("/api/answers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: Number(id), nomorPendaftaran: nomor, answers }) });
      const d = await res.json();
      await idbDelete(key);
      if (!res.ok) throw new Error(d.error || "Tidak bisa mengirim jawaban");
      setDone(true); setStatus(`Jawaban sudah terkirim${otomatis ? " otomatis karena waktu habis" : ""}. Nilai pilihan ganda: ${d.nilaiPG} (benar ${d.benarPG} dari ${d.totalPG}).${d.perluKoreksiManual ? " Soal uraian dan pasangkan menunggu dinilai guru." : ""}`);
    } catch (e: any) {
      submitted.current = false;
      setStatus(`Jawaban belum terkirim ke sekolah. Jawabanmu aman tersimpan di perangkat ini — tekan "Kirim Jawaban" saat internet menyala.`);
    }
  };
  const sync = async () => { if (!navigator.onLine) { setStatus("Internet mati — jawabanmu tetap tersimpan di perangkat ini."); return; } await submit(false); };

  if (done) return (
    <div className="mx-auto max-w-xl px-4 py-12 animate-fade-up sm:px-6">
      <div className="card p-8 text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><Icon d={paths.check} className="size-7" /></span>
        <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900">Ujian Selesai</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-500">{status}</p>
        <button onClick={() => router.push(`/hasil/${nomor}`)} className="btn-primary mt-6">Lihat Hasil <Icon d={paths.arrowRight} className="size-4" /></button>
      </div>
    </div>
  );
  if (!sesi || !soal.length) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <span className="mx-auto block size-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-slate-500">{status || "Sebentar, sedang memuat…"}</p>
    </div>
  );
  const q = soal[idx];
  const terjawab = soal.filter((s) => jawab[s.id]).length;
  const total = sesi.durasiMenit * 60;
  const pctSisa = total > 0 ? Math.max(0, Math.round((sisa / total) * 100)) : 0;
  const isError = status.startsWith("Jawaban belum") || status.startsWith("Internet mati");
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 animate-fade-up sm:px-6">
      {/* Header jadwal ujian */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="eyebrow">Ruang Ujian Online</p>
          <h1 className="mt-1 truncate font-display text-xl font-extrabold tracking-tight text-slate-900">{sesi.nama}</h1>
          <p className="mt-0.5 font-mono text-xs text-slate-500">{nomor} · {soal.length} soal · {terjawab} dijawab</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone={online ? "emerald" : "rose"}>{online ? "Internet menyala" : "Internet mati — jawaban tersimpan di perangkat ini"}</Badge>
          <Timer seconds={sisa} />
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Sisa waktu ujian" aria-valuenow={pctSisa} aria-valuemin={0} aria-valuemax={100}>
          <div className={`h-full rounded-full transition-all duration-1000 ${sisa < 300 ? "bg-rose-500" : "bg-gradient-to-r from-brand-500 to-teal-500"}`} style={{ width: `${pctSisa}%` }} />
        </div>
      </div>
      {status && (
        <p className={`mt-4 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 ring-inset ${isError ? "bg-rose-50 text-rose-700 ring-rose-600/15" : "bg-amber-50 text-amber-800 ring-amber-600/15"}`} role="status">
          <Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> {status}
        </p>
      )}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_260px]">
        {/* Soal */}
        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-500">Soal {idx + 1} dari {soal.length}</span>
            <Badge tone="sky">{q.mapel}</Badge>
            <Badge tone="slate">{tipeLabel(q.tipe)}</Badge>
            <Badge tone={q.kesulitan === "Sulit" ? "rose" : q.kesulitan === "Mudah" ? "emerald" : "amber"}>{q.kesulitan}</Badge>
          </div>
          <p className="mt-4 text-lg font-bold leading-relaxed text-slate-900">{q.pertanyaan}</p>
          {q.mediaUrl && <a href={q.mediaUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline"><Icon d={paths.file} className="size-4" /> Lihat gambar / suara</a>}
          {q.tipe === "PG" && (
            <div className="mt-6 space-y-2.5" role="radiogroup" aria-label={`Pilihan jawaban soal ${idx + 1}`}>
              {q.opsi.map((o: string, i: number) => {
                const L = String.fromCharCode(65 + i);
                const active = jawab[q.id] === L;
                return (
                  <label key={L} className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition-all ${active ? "border-brand-500 bg-brand-50/60 ring-4 ring-brand-500/10" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"}`}>
                    <input type="radio" name={`q${q.id}`} checked={active} onChange={() => setJ(q.id, L)} className="mt-1 size-4 accent-brand-600" />
                    <span className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${active ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`}>{L}</span>
                    <span className="text-[15px] leading-relaxed text-slate-700">{o}</span>
                  </label>
                );
              })}
            </div>
          )}
          {q.tipe === "Essay" && (
            <textarea className="input mt-6 min-h-36 resize-y" placeholder="Tulis jawabanmu di sini..." value={jawab[q.id] || ""} onChange={(e) => setJ(q.id, e.target.value)} aria-label="Jawaban uraian" />
          )}
          {q.tipe === "Menjodohkan" && (
            <div className="mt-6 space-y-2.5">
              {q.pasangan.map((p: any, i: number) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-semibold text-slate-700">{p.kiri}</span>
                  <Icon d={paths.arrowRight} className="size-4 shrink-0 text-slate-400" />
                  <input className="input flex-1" placeholder="Jawaban / nomor pasangan" value={(jawab[q.id] || "").split(";")[i] || ""} onChange={(e) => { const parts = (jawab[q.id] || "").split(";"); parts[i] = e.target.value; setJ(q.id, parts.join(";")); }} aria-label={`Pasangan untuk ${p.kiri}`} />
                </div>
              ))}
            </div>
          )}
          <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
            <button disabled={idx === 0} onClick={() => setIdx(idx - 1)} className="btn-secondary disabled:opacity-40">Sebelumnya</button>
            <button onClick={() => setRagu((p) => ({ ...p, [q.id]: !p[q.id] }))} className={`btn-secondary ${ragu[q.id] ? "!border-amber-300 !bg-amber-50 !text-amber-700" : ""}`} aria-pressed={!!ragu[q.id]}>
              {ragu[q.id] ? "Ragu-ragu · ketuk untuk batal" : "Tandai Ragu-ragu"}
            </button>
            <span className="flex-1" />
            {idx < soal.length - 1
              ? <button onClick={() => setIdx(idx + 1)} className="btn-primary">Berikutnya <Icon d={paths.arrowRight} className="size-4" /></button>
              : <button onClick={() => submit(false)} className="btn-primary">Selesai dan Kirim Jawaban</button>}
            <button onClick={sync} className="btn-ghost !text-brand-700 ring-1 ring-inset ring-brand-600/20">Kirim Jawaban</button>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400"><Icon d={paths.shield} className="size-3.5" /> Setiap jawaban langsung tersimpan di HP/komputer ini.</p>
        </div>
        {/* Navigasi soal */}
        <aside className="card h-fit p-5 lg:sticky lg:top-24" aria-label="Navigasi soal">
          <div className="flex items-center justify-between">
            <p className="font-bold text-slate-900">Navigasi Soal</p>
            <span className="text-xs font-bold text-slate-500">{terjawab}/{soal.length}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Soal yang sudah dijawab" aria-valuenow={terjawab} aria-valuemin={0} aria-valuemax={soal.length}>
            <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${soal.length ? (terjawab / soal.length) * 100 : 0}%` }} />
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {soal.map((s, i) => (
              <button key={s.id} onClick={() => setIdx(i)} aria-label={`Soal ${i + 1}${jawab[s.id] ? ", sudah dijawab" : ragu[s.id] ? ", ragu-ragu" : ", belum dijawab"}`} className={`rounded-xl py-2.5 text-sm font-extrabold transition-all ${i === idx ? "bg-slate-900 text-white shadow-card" : jawab[s.id] ? "bg-emerald-100 text-emerald-800 ring-1 ring-inset ring-emerald-600/20" : ragu[s.id] ? "bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-600/20" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{i + 1}</button>
            ))}
          </div>
          <ul className="mt-4 space-y-1.5 text-xs text-slate-500">
            <li className="flex items-center gap-2"><span className="size-2.5 rounded bg-emerald-500" /> Sudah dijawab</li>
            <li className="flex items-center gap-2"><span className="size-2.5 rounded bg-amber-400" /> Ragu-ragu</li>
            <li className="flex items-center gap-2"><span className="size-2.5 rounded bg-slate-300" /> Belum dijawab</li>
            <li className="flex items-center gap-2"><span className="size-2.5 rounded bg-slate-900" /> Soal aktif</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
