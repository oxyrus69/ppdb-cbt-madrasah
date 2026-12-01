"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StatCard from "@/components/StatCard";
import { getSession } from "@/lib/auth";
import { Icon, paths } from "@/components/ui";

export default function Dashboard() {
  const router = useRouter(); const [s, setS] = useState<any>(null); const [st, setSt] = useState<any>(null);
  useEffect(() => { const sess = getSession(); if (!sess) { router.push("/login"); return; } setS(sess);
    Promise.all([fetch("/api/registrations").then((r) => r.json()), fetch("/api/questions").then((r) => r.json()), fetch("/api/sessions").then((r) => r.json()), fetch("/api/participants").then((r) => r.json())]).then(([regs, qs, sesi, parts]) => {
      const nilai = parts.filter((p: any) => p.nilai != null).map((p: any) => p.nilai);
      setSt({ total: regs.length, verif: regs.filter((r: any) => r.status === "Diverifikasi").length, menunggu: regs.filter((r: any) => r.status === "Menunggu").length, lulus: regs.filter((r: any) => r.hasil === "Lulus").length, soal: qs.length, sesiAktif: sesi.filter((x: any) => x.status === "Aktif").length, rata: nilai.length ? (nilai.reduce((a: number, b: number) => a + b, 0) / nilai.length).toFixed(1) : "-" });
    });
  }, [router]);
  if (!s) return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <span className="mx-auto block size-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-slate-500">Sebentar, sedang memuat…</p>
    </div>
  );
  const quick = [
    { href: "/daftar", icon: "file" as const, title: "Pendaftaran", desc: "Formulir PPDB calon siswa", show: true },
    { href: "/ujian", icon: "book" as const, title: "Ujian Online", desc: "Ruang ujian online", show: true },
    { href: "/pengumuman", icon: "trophy" as const, title: "Pengumuman", desc: "Cek kelulusan", show: true },
    { href: "/panitia/verifikasi", icon: "shield" as const, title: "Periksa Berkas", desc: "Setujui atau tolak pendaftar", show: s.role === "Admin" || s.role === "Panitia PPDB" },
    { href: "/panitia/sesi-ujian", icon: "calendar" as const, title: "Jadwal Ujian", desc: "Kode ujian dan peserta", show: s.role === "Admin" || s.role === "Panitia PPDB" },
    { href: "/guru/bank-soal", icon: "book" as const, title: "Kumpulan Soal", desc: "Buat dan ubah soal pilihan ganda, uraian, dan pasangkan", show: s.role === "Admin" || s.role === "Guru" },
    { href: `/hasil/${s.nomor}`, icon: "check" as const, title: "Hasil Ujian Saya", desc: "Nilai pilihan ganda langsung keluar", show: !!s.nomor },
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 animate-fade-up sm:px-6">
      <div className="page-head flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Ringkasan · {s.role}</p>
          <h1 className="page-title mt-2">Selamat datang, {s.nama}</h1>
          <p className="page-sub">{s.nomor ? `Nomor pendaftaran ${s.nomor}` : "Ringkasan PPDB dan ujian online hari ini."}</p>
        </div>
        <Link href="/daftar" className="btn-primary">Pendaftaran Baru</Link>
      </div>
      {st && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label="Total Pendaftar" value={st.total} sub="Semua jalur PPDB 2026" icon={<Icon d={paths.users} className="size-5" />} tone="sky" />
          <StatCard label="Sudah Diperiksa" value={st.verif} sub={`${st.menunggu} masih menunggu diperiksa`} icon={<Icon d={paths.check} className="size-5" />} tone="emerald" />
          <StatCard label="Lulus" value={st.lulus} sub="Berdasarkan hasil seleksi" icon={<Icon d={paths.trophy} className="size-5" />} tone="amber" />
          <StatCard label="Kumpulan Soal" value={st.soal} sub="Pilihan ganda, uraian, dan pasangkan" icon={<Icon d={paths.book} className="size-5" />} tone="emerald" />
          <StatCard label="Jadwal Ujian Aktif" value={st.sesiAktif} sub="Jadwal ujian yang sedang dibuka" icon={<Icon d={paths.calendar} className="size-5" />} tone="sky" />
          <StatCard label="Nilai Rata-rata Ujian" value={st.rata} sub="Dari peserta yang sudah ujian" icon={<Icon d={paths.spark} className="size-5" />} tone="amber" />
        </div>
      )}
      <h2 className="mt-10 font-display text-xl font-extrabold tracking-tight text-slate-900">Menu Cepat</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {quick.filter((q) => q.show).map((q) => (
          <Link key={q.href + q.title} href={q.href} className="card card-hover group flex items-start gap-4 p-5">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
              <Icon d={paths[q.icon]} className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-slate-900">{q.title}</span>
              <span className="mt-0.5 block text-sm text-slate-500">{q.desc}</span>
            </span>
            <Icon d={paths.arrowRight} className="mt-1 size-4 shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-brand-600" />
          </Link>
        ))}
      </div>
    </div>
  );
}
