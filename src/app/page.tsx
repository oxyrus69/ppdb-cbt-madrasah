import Link from "next/link";
import { Icon, LogoMark, SectionHeading, paths } from "@/components/ui";

const jalur = [
  { nama: "Prestasi", kuota: "30 kursi", desc: "Untuk siswa berprestasi akademik, lomba, dan tahfidz.", syarat: ["Nilai rapor paling sedikit 85", "Sertifikat lomba / tahfidz", "Surat rekomendasi sekolah asal"], icon: "trophy" as const, tone: "bg-amber-50 text-amber-600" },
  { nama: "Reguler", kuota: "120 kursi", desc: "Jalur utama untuk lulusan SD/MI sederajat.", syarat: ["Lulus SD/MI sederajat", "Nilai rapor paling sedikit 70", "Mengikuti ujian seleksi"], icon: "users" as const, tone: "bg-emerald-50 text-emerald-600" },
  { nama: "Afirmasi", kuota: "20 kursi", desc: "Untuk keluarga kurang mampu dan pemegang KIP/PKH.", syarat: ["Bantuan KIP/PKH atau surat tidak mampu", "Nilai rapor paling sedikit 65", "Wawancara orang tua"], icon: "heart" as const, tone: "bg-sky-50 text-sky-600" },
];

const jadwal = [
  { tahap: "Pendaftaran Online", tanggal: "1 – 30 Juni 2026", desc: "Isi formulir dan unggah KK serta rapor." },
  { tahap: "Periksa Berkas", tanggal: "2 – 5 Juli 2026", desc: "Panitia memeriksa kelengkapan dokumen." },
  { tahap: "Ujian Seleksi Gelombang 1", tanggal: "15 Juni 2026", desc: "Ujian lewat komputer, kode ujian CBT2026." },
  { tahap: "Pengumuman Kelulusan", tanggal: "10 Juli 2026", desc: "Cek hasil dengan nomor pendaftaran." },
  { tahap: "Daftar Ulang", tanggal: "13 – 17 Juli 2026", desc: "Konfirmasi dan penyerahan berkas asli." },
];

const keunggulan = [
  { icon: "wifiOff" as const, title: "Ujian tetap jalan walau internet mati", desc: "Internet mati di tengah ujian? Jawabanmu tetap tersimpan di perangkat ini dan terkirim otomatis saat internet menyala." },
  { icon: "check" as const, title: "Nilai langsung keluar", desc: "Nilai pilihan ganda langsung keluar begitu ujian selesai. Guru tidak perlu memeriksa ratusan lembar kertas." },
  { icon: "shield" as const, title: "Aman & tertib", desc: "Kode ujian, waktu ujian, dan peserta diatur panitia dari satu tempat." },
];

export default function Home() {
  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -top-32 left-1/2 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-300/40 via-teal-200/40 to-amber-200/40 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-card ring-1 ring-inset ring-brand-600/10">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-brand-500" />
              </span>
              PPDB Gelombang 1 dibuka · 1 – 30 Juni 2026
            </span>
            <h1 className="mt-6 font-display text-[42px] font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl">
              Daftar PPDB &amp; ujian online,{" "}
              <span className="bg-gradient-to-r from-brand-600 via-teal-600 to-brand-500 bg-clip-text text-transparent">semua dalam satu portal.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-500 sm:text-lg">
              Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran 2026/2027. Daftar online, periksa berkas, dan ujian seleksi lewat komputer. Jawabanmu tersimpan otomatis, walau internet mati.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/daftar" className="btn-primary !px-6 !py-3 !text-[15px]">
                Daftar Sekarang <Icon d={paths.arrowRight} className="size-4" />
              </Link>
              <Link href="/pengumuman" className="btn-secondary !px-6 !py-3 !text-[15px]">Cek Kelulusan</Link>
              <Link href="/ujian" className="btn-secondary !px-6 !py-3 !text-[15px]">Masuk Ujian Online</Link>
            </div>
            <p className="mt-5 text-xs font-semibold text-slate-400">Tanpa antre di sekolah · Nomor pendaftaran dibuat otomatis · Gratis</p>
          </div>

          {/* Foto sekolah */}
          <figure className="mx-auto mt-10 max-w-4xl">
            <img src="/images/hero-madrasah.webp" alt="Gedung madrasah dan para siswa di halaman sekolah pada pagi hari" className="aspect-[4/3] w-full rounded-3xl bg-[#e6f2ee] object-contain shadow-card ring-1 ring-slate-200/80 sm:aspect-[16/9]" />
            <figcaption className="mt-2 text-center text-xs font-semibold text-slate-400">Gedung madrasah — tempat belajar para siswa.</figcaption>
          </figure>

          {/* Statistik */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[["170", "Total kursi", "di tiga jalur"], ["3", "Jalur pendaftaran", "Prestasi · Reguler · Afirmasi"], ["12+", "Soal di kumpulan soal", "Pilihan ganda, uraian, dan pasangkan"], ["100%", "Ujian tetap jalan", "jawaban tersimpan di perangkat ini"]].map(([v, l, s]) => (
              <div key={l} className="card card-hover p-5 text-center">
                <p className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{v}</p>
                <p className="mt-1 text-sm font-bold text-slate-700">{l}</p>
                <p className="text-xs text-slate-400">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Jalur */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Jalur pendaftaran" title="Pilih jalur yang sesuai" sub="Tiga jalur dengan kuota dan syarat yang jelas. Satu pendaftar, satu jalur." />
          <Link href="/daftar" className="btn-ghost">Lihat formulir <Icon d={paths.arrowRight} className="size-4" /></Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {jalur.map((j) => (
            <article key={j.nama} className="card card-hover flex flex-col p-6">
              <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${j.tone}`}>
                <Icon d={paths[j.icon]} className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-xl font-extrabold tracking-tight text-slate-900">{j.nama}</h3>
              <p className="mt-1 text-sm text-slate-500">{j.desc}</p>
              <p className="mt-3 inline-flex w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700 ring-1 ring-inset ring-brand-600/15">Kuota: {j.kuota}</p>
              <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                {j.syarat.map((s) => (
                  <li key={s} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <Icon d={paths.check} className="mt-0.5 size-4 shrink-0 text-brand-600" />
                    {s}
                  </li>
                ))}
              </ul>
              <Link href="/daftar" className="btn-secondary mt-auto pt-0 !mt-6 w-full">Daftar jalur {j.nama}</Link>
            </article>
          ))}
        </div>
      </section>

      {/* Keunggulan ujian online */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-card sm:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-md">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-teal-300">Ujian Online</p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Ujian yang tenang, tanpa panik.</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Ruang ujian online menyimpan setiap jawaban di perangkat siswa. Internet sekolah mati pun ujian tetap jalan.
              </p>
              <Link href="/ujian" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100">
                Coba ruang ujian <Icon d={paths.arrowRight} className="size-4" />
              </Link>
              <img src="/images/ruang-ujian.webp" alt="Seorang siswa mengerjakan ujian online di laptop di dalam kelas" loading="lazy" className="mt-6 aspect-[4/3] w-full rounded-2xl object-cover ring-1 ring-white/15" />
            </div>
            <div className="grid flex-1 gap-4 sm:grid-cols-3 lg:max-w-2xl">
              {keunggulan.map((k) => (
                <div key={k.title} className="rounded-2xl bg-white/5 p-5 ring-1 ring-inset ring-white/10">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">
                    <Icon d={paths[k.icon]} className="size-5" />
                  </span>
                  <p className="mt-3 font-bold">{k.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{k.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Jadwal timeline */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading eyebrow="Jadwal PPDB 2026" title="Jadwal pendaftaran" sub="Tandai tanggal pentingnya. Semua pengumuman juga bisa dicek dengan nomor pendaftaran." />
        <ol className="relative mt-8 space-y-0 border-l-2 border-slate-200 pl-0">
          {jadwal.map((j, i) => (
            <li key={j.tahap} className="relative flex gap-4 pb-8 pl-8 last:pb-0">
              <span className={`absolute -left-[13px] top-1 flex size-6 items-center justify-center rounded-full text-[11px] font-extrabold text-white ring-4 ring-slate-50 ${i === 0 ? "bg-brand-600" : "bg-slate-400"}`} aria-hidden="true">{i + 1}</span>
              <div className="card card-hover flex-1 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
                <div>
                  <p className="font-bold text-slate-900">{j.tahap}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{j.desc}</p>
                </div>
                <p className="mt-2 flex shrink-0 items-center gap-2 text-sm font-bold text-brand-700 sm:mt-0">
                  <Icon d={paths.calendar} className="size-4" /> {j.tanggal}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="card mt-10 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <LogoMark className="size-10 shrink-0" />
            <div>
              <p className="font-bold text-slate-900">Sudah punya nomor pendaftaran?</p>
              <p className="text-sm text-slate-500">Cek status berkas dan kelulusanmu kapan saja, tanpa perlu datang ke sekolah.</p>
            </div>
          </div>
          <Link href="/pengumuman" className="btn-primary shrink-0">Cek Kelulusan</Link>
        </div>
      </section>
    </div>
  );
}
