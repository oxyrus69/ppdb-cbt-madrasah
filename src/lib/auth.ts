export type Role = "Admin" | "Panitia PPDB" | "Guru" | "Calon Siswa";
export interface Session { role: Role; nama: string; email?: string; nomor?: string; }
export const DEMO_ACCOUNTS: { email: string; password: string; role: Role; nama: string }[] = [
  { email: "admin@madrasah.id", password: "admin123", role: "Admin", nama: "Administrator" },
  { email: "panitia@madrasah.id", password: "panitia123", role: "Panitia PPDB", nama: "Panitia PPDB" },
  { email: "guru@madrasah.id", password: "guru123", role: "Guru", nama: "Guru Madrasah" },
];
export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try { const raw = localStorage.getItem("ppdb_session"); return raw ? JSON.parse(raw) as Session : null; } catch { return null; }
}
export function setSession(s: Session) { localStorage.setItem("ppdb_session", JSON.stringify(s)); }
export function clearSession() { localStorage.removeItem("ppdb_session"); }
