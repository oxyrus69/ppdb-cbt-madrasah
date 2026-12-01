import "./globals.css";
import Navbar from "@/components/Navbar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portal PPDB & Ujian Online Madrasah",
  description: "Penerimaan Peserta Didik Baru (PPDB) Madrasah — daftar online, periksa berkas, dan ujian seleksi lewat komputer. Ujian tetap jalan walau internet mati.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        {/* Huruf Plus Jakarta Sans dimuat saat halaman dibuka; kalau internet mati, huruf sistem dipakai. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans">
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <footer className="no-print mt-16 border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-display text-base font-extrabold tracking-tight text-slate-900">Portal PPDB &amp; Ujian Online Madrasah</p>
                <p className="mt-1 max-w-sm text-sm leading-relaxed text-slate-500">
                  Penerimaan Peserta Didik Baru Tahun Ajaran 2026/2027. Daftar online, periksa berkas, dan ujian seleksi lewat komputer.
                </p>
              </div>
              <div className="text-sm text-slate-500">
                <p className="font-bold text-slate-700">PPDB Gelombang 1</p>
                <p className="mt-1">Pendaftaran: 1 – 30 Juni 2026</p>
                <p>Pengumuman: 10 Juli 2026</p>
              </div>
            </div>
            <p className="mt-8 border-t border-slate-100 pt-5 text-center text-xs text-slate-400">
              © 2026 Madrasah — Portal PPDB &amp; Ujian Online
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
