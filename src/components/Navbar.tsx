"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getSession, clearSession, Session } from "@/lib/auth";
import { LogoMark, Icon, paths } from "@/components/ui";

export default function Navbar() {
  const [s, setS] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => { setS(getSession()); const h = () => setS(getSession()); window.addEventListener("ppdb-auth", h); return () => window.removeEventListener("ppdb-auth", h); }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  const logout = () => { clearSession(); setS(null); window.dispatchEvent(new Event("ppdb-auth")); window.location.href = "/"; };
  const linkCls = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${pathname === href ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`;
  const links = (
    <>
      <Link href="/" className={linkCls("/")}>Beranda</Link>
      <Link href="/daftar" className={linkCls("/daftar")}>Daftar</Link>
      <Link href="/pengumuman" className={linkCls("/pengumuman")}>Pengumuman</Link>
      <Link href="/ujian" className={linkCls("/ujian")}>Ujian Online</Link>
      {s && (s.role === "Admin" || s.role === "Panitia PPDB") && (
        <>
          <Link href="/panitia/verifikasi" className={linkCls("/panitia/verifikasi")}>Periksa Berkas</Link>
          <Link href="/panitia/sesi-ujian" className={linkCls("/panitia/sesi-ujian")}>Jadwal Ujian</Link>
        </>
      )}
      {s && (s.role === "Admin" || s.role === "Guru") && <Link href="/guru/bank-soal" className={linkCls("/guru/bank-soal")}>Kumpulan Soal</Link>}
      {s && <Link href="/dashboard" className={linkCls("/dashboard")}>Ringkasan</Link>}
    </>
  );
  return (
    <header className="no-print sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <LogoMark />
            <span className="min-w-0">
              <span className="block truncate font-display text-[15px] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-base">
                Madrasah PPDB &amp; Ujian Online
              </span>
              <span className="hidden text-[11px] font-semibold text-slate-400 sm:block">Tahun Ajaran 2026/2027</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">{links}</nav>
          <div className="hidden items-center gap-2 lg:flex">
            {s ? (
              <>
                <span className="max-w-44 truncate rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-600/15" title={`${s.nama} (${s.role})`}>
                  {s.nama} · {s.role}
                </span>
                <button onClick={logout} className="btn-secondary !px-4 !py-2">Keluar</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-secondary !px-4 !py-2">Masuk</Link>
                <Link href="/daftar" className="btn-primary !px-4 !py-2">Daftar PPDB</Link>
              </>
            )}
          </div>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Tutup menu" : "Buka menu"}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="size-5" aria-hidden="true">
              {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden animate-fade-in">
          <nav className="flex flex-col gap-1" aria-label="Navigasi mobile">{links}</nav>
          <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
            {s ? (
              <>
                <span className="flex-1 truncate rounded-xl bg-brand-50 px-3 py-2.5 text-sm font-bold text-brand-700">{s.nama} · {s.role}</span>
                <button onClick={logout} className="btn-secondary">Keluar</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-secondary flex-1">Masuk</Link>
                <Link href="/daftar" className="btn-primary flex-1">Daftar PPDB</Link>
              </>
            )}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
            <Icon d={paths.shield} className="size-3.5" /> Data pendaftaran tersimpan aman di sistem madrasah.
          </p>
        </div>
      )}
    </header>
  );
}
