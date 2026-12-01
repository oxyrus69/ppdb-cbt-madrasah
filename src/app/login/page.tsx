"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_ACCOUNTS, setSession } from "@/lib/auth";
import { Icon, LogoMark, paths } from "@/components/ui";

export default function Login() {
  const router = useRouter(); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [nomor, setNomor] = useState(""); const [mode, setMode] = useState<"staff" | "siswa">("staff"); const [err, setErr] = useState("");
  const staff = async (e: React.FormEvent) => { e.preventDefault(); const a = DEMO_ACCOUNTS.find((x) => x.email === email.trim().toLowerCase() && x.password === password); if (!a) return setErr("Email atau kata sandi contoh salah. Coba lagi."); setSession({ role: a.role, nama: a.nama, email: a.email }); window.dispatchEvent(new Event("ppdb-auth")); router.push("/dashboard"); };
  const siswa = async (e: React.FormEvent) => { e.preventDefault(); const res = await fetch(`/api/announcement?nomor=${encodeURIComponent(nomor.trim())}`); const d = await res.json(); if (!res.ok) return setErr(d.error); setSession({ role: "Calon Siswa", nama: d.nama, nomor: d.nomor }); window.dispatchEvent(new Event("ppdb-auth")); router.push("/dashboard"); };
  const fill = (em: string, pw: string) => { setEmail(em); setPassword(pw); };
  return (
    <div className="mx-auto max-w-md px-4 py-12 animate-fade-up sm:px-6">
      <div className="text-center">
        <LogoMark className="size-12" />
        <h1 className="page-title mt-4">Selamat datang kembali</h1>
        <p className="page-sub">Masuk untuk mengurus PPDB, kumpulan soal, atau melihat hasil ujianmu.</p>
      </div>
      <div className="mt-6 rounded-2xl bg-slate-100 p-1.5" role="tablist" aria-label="Jenis akun">
        <div className="grid grid-cols-2 gap-1">
          <button type="button" role="tab" aria-selected={mode === "staff"} onClick={() => setMode("staff")} className={`rounded-xl py-2.5 text-sm font-bold transition-all ${mode === "staff" ? "bg-white text-slate-900 shadow-card" : "text-slate-500 hover:text-slate-700"}`}>Admin / Panitia / Guru</button>
          <button type="button" role="tab" aria-selected={mode === "siswa"} onClick={() => setMode("siswa")} className={`rounded-xl py-2.5 text-sm font-bold transition-all ${mode === "siswa" ? "bg-white text-slate-900 shadow-card" : "text-slate-500 hover:text-slate-700"}`}>Calon Siswa</button>
        </div>
      </div>
      {mode === "staff" ? (
        <form onSubmit={staff} className="card mt-4 space-y-5 p-6 sm:p-7">
          {err && <p className="flex items-start gap-2.5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/15" role="alert"><Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> {err}</p>}
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" required type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@madrasah.id" autoComplete="email" />
          </div>
          <div>
            <label htmlFor="password" className="label">Kata Sandi</label>
            <input id="password" required type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
          </div>
          <button className="btn-primary w-full !py-3">Masuk</button>
        </form>
      ) : (
        <form onSubmit={siswa} className="card mt-4 space-y-5 p-6 sm:p-7">
          {err && <p className="flex items-start gap-2.5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/15" role="alert"><Icon d={paths.alert} className="mt-0.5 size-4 shrink-0" /> {err}</p>}
          <div>
            <label htmlFor="nomor" className="label">Nomor Pendaftaran</label>
            <input id="nomor" required className="input font-mono" value={nomor} onChange={(e) => setNomor(e.target.value)} placeholder="PPDB-2026-0001" autoComplete="off" />
            <p className="mt-2 text-xs text-slate-400">Nomor ini tertera di kartu peserta yang kamu terima setelah mendaftar.</p>
          </div>
          <button className="btn-primary w-full !py-3">Masuk sebagai Calon Siswa</button>
        </form>
      )}
      <div className="card mt-4 p-5">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Icon d={paths.shield} className="size-4 text-brand-600" /> Akun contoh — ketuk untuk mengisi
        </p>
        <div className="mt-3 space-y-1.5">
          {DEMO_ACCOUNTS.map((a) => (
            <button key={a.email} type="button" onClick={() => { setMode("staff"); fill(a.email, a.password); }} className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-left text-sm transition hover:border-brand-300 hover:bg-brand-50/50">
              <span><span className="font-bold text-slate-800">{a.role}</span><span className="block font-mono text-xs text-slate-500">{a.email}</span></span>
              <span className="shrink-0 font-mono text-xs font-bold text-brand-700">{a.password}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-400">Calon Siswa: gunakan nomor pendaftaran, contoh PPDB-2026-0001.</p>
      </div>
    </div>
  );
}
