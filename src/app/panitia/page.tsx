"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function Panitia() { const r = useRouter(); useEffect(() => { r.replace("/dashboard"); }, [r]); return <div className="mx-auto max-w-xl px-4 py-16 text-center"><span className="mx-auto block size-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" aria-hidden="true" /><p className="mt-4 text-sm font-semibold text-slate-500">Membuka halaman ringkasan panitia…</p></div>; }
