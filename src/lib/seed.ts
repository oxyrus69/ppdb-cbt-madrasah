import { getDb } from "../db";
import { registrations, documents, questionBanks, examSessions, examParticipants } from "../db/schema";

const now = () => new Date().toISOString();
const PG = (mapel: string, q: string, opsi: string[], kunci: string, kesulitan: string, kisi: string) => ({
  mapel, tipe: "PG", pertanyaan: q, opsi: JSON.stringify(opsi), kunci, pasangan: "[]", kesulitan, kisiKisi: kisi, mediaUrl: "", createdAt: now(),
});

export async function seedIfEmpty() {
  const d = getDb();
  const existing: any[] = await d.select().from(registrations).limit(1);
  if (existing.length > 0) return { seeded: false };
  const regs = [
    { nomor: "PPDB-2026-0001", nama: "Ahmad Fauzi", nisn: "0012345678", tempatLahir: "Jakarta", tanggalLahir: "2012-05-10", jenisKelamin: "Laki-laki", alamat: "Jl. Merdeka No. 12, Jakarta", asalSekolah: "SDN 01 Jakarta", noHp: "081234567890", email: "ahmad.fauzi@example.com", jalur: "Reguler", nilaiRapor: 88.5, status: "Diverifikasi", hasil: "Lulus", alasan: "", createdAt: now() },
    { nomor: "PPDB-2026-0002", nama: "Siti Maryam", nisn: "0012345679", tempatLahir: "Bogor", tanggalLahir: "2012-03-22", jenisKelamin: "Perempuan", alamat: "Jl. Kenanga No. 5, Bogor", asalSekolah: "SDN 02 Bogor", noHp: "081234567891", email: "siti.maryam@example.com", jalur: "Prestasi", nilaiRapor: 92.0, status: "Diverifikasi", hasil: "Lulus", alasan: "", createdAt: now() },
    { nomor: "PPDB-2026-0003", nama: "Budi Santoso", nisn: "0012345680", tempatLahir: "Depok", tanggalLahir: "2012-08-15", jenisKelamin: "Laki-laki", alamat: "Jl. Anggrek No. 8, Depok", asalSekolah: "SDN 03 Depok", noHp: "081234567892", email: "budi.santoso@example.com", jalur: "Reguler", nilaiRapor: 76.5, status: "Diverifikasi", hasil: "Menunggu", alasan: "", createdAt: now() },
    { nomor: "PPDB-2026-0004", nama: "Aisyah Putri", nisn: "0012345681", tempatLahir: "Bekasi", tanggalLahir: "2012-11-30", jenisKelamin: "Perempuan", alamat: "Jl. Melati No. 3, Bekasi", asalSekolah: "SDN 04 Bekasi", noHp: "081234567893", email: "aisyah.putri@example.com", jalur: "Afirmasi", nilaiRapor: 81.0, status: "Menunggu", hasil: "Menunggu", alasan: "", createdAt: now() },
    { nomor: "PPDB-2026-0005", nama: "Rizky Ramadhan", nisn: "0012345682", tempatLahir: "Tangerang", tanggalLahir: "2012-01-18", jenisKelamin: "Laki-laki", alamat: "Jl. Mawar No. 21, Tangerang", asalSekolah: "SDN 05 Tangerang", noHp: "081234567894", email: "rizky.ramadhan@example.com", jalur: "Reguler", nilaiRapor: 70.0, status: "Ditolak", hasil: "Tidak Lulus", alasan: "Berkas rapor tidak lengkap", createdAt: now() },
    { nomor: "PPDB-2026-0006", nama: "Dewi Lestari", nisn: "0012345683", tempatLahir: "Jakarta", tanggalLahir: "2012-06-25", jenisKelamin: "Perempuan", alamat: "Jl. Dahlia No. 9, Jakarta", asalSekolah: "SDN 06 Jakarta", noHp: "081234567895", email: "dewi.lestari@example.com", jalur: "Prestasi", nilaiRapor: 90.5, status: "Diverifikasi", hasil: "Menunggu", alasan: "", createdAt: now() },
  ];
  await d.insert(registrations).values(regs);
  for (const r of regs) {
    await d.insert(documents).values([
      { registrationNomor: r.nomor, jenis: "KK", namaFile: `KK_${r.nomor}.pdf`, ukuran: 245000, createdAt: now() },
      { registrationNomor: r.nomor, jenis: "Rapor", namaFile: `Rapor_${r.nomor}.pdf`, ukuran: 312000, createdAt: now() },
    ]);
  }
  const qs = [
    PG("Matematika", "Hasil dari 12 x 8 + 24 adalah ....", ["96", "120", "110", "100"], "B", "Mudah", "Operasi hitung campuran bilangan bulat"),
    PG("Matematika", "Sebuah persegi memiliki sisi 9 cm. Luasnya adalah ....", ["36 cm2", "81 cm2", "18 cm2", "72 cm2"], "B", "Mudah", "Luas bangun datar persegi"),
    PG("Matematika", "FPB dari 24 dan 36 adalah ....", ["6", "8", "12", "18"], "C", "Sedang", "FPB dan KPK"),
    PG("Matematika", "Jika x + 7 = 15, maka nilai x adalah ....", ["7", "8", "9", "22"], "B", "Sedang", "Persamaan linear satu variabel"),
    PG("Bahasa Indonesia", "Antonim kata 'rajin' adalah ....", ["tekun", "malas", "giat", "ulet"], "B", "Mudah", "Antonim dan sinonim"),
    PG("Bahasa Indonesia", "Kalimat berikut yang menggunakan huruf kapital dengan benar adalah ....", ["saya pergi ke jakarta.", "Saya pergi ke Jakarta.", "saya Pergi ke Jakarta.", "Saya pergi Ke jakarta."], "B", "Sedang", "Penggunaan huruf kapital"),
    PG("Bahasa Indonesia", "Ide pokok paragraf disebut juga ....", ["kalimat penjelas", "gagasan utama", "kesimpulan", "judul"], "B", "Sedang", "Membaca dan memahami paragraf"),
    PG("IPA", "Bagian tumbuhan yang berfungsi menyerap air adalah ....", ["daun", "batang", "akar", "bunga"], "C", "Mudah", "Bagian tumbuhan dan fungsinya"),
    PG("IPA", "Contoh perubahan wujud benda dari cair menjadi gas adalah ....", ["es mencair", "air mendidih", "lilin meleleh", "embun terbentuk"], "B", "Sedang", "Perubahan wujud benda"),
    PG("IPA", "Gaya yang menyebabkan benda jatuh ke bumi adalah gaya ....", ["gesek", "magnet", "gravitasi", "otot"], "C", "Mudah", "Gaya dan gerak"),
    { mapel: "PAI", tipe: "Essay", pertanyaan: "Jelaskan pengertian puasa dan sebutkan tiga hikmah berpuasa bagi seorang muslim!", opsi: "[]", kunci: "Puasa adalah menahan diri dari makan, minum, dan hal yang membatalkan dari terbit fajar hingga terbenam matahari. Hikmah: melatih kesabaran, meningkatkan ketakwaan, dan menumbuhkan empati kepada fakir miskin.", pasangan: "[]", kesulitan: "Sedang", kisiKisi: "Puasa dan hikmahnya", mediaUrl: "", createdAt: now() },
    { mapel: "PAI", tipe: "Menjodohkan", pertanyaan: "Jodohkan rukun Islam berikut dengan urutannya yang benar!", opsi: "[]", kunci: "Syahadat-1;Shalat-2;Zakat-3;Puasa-4;Haji-5", pasangan: JSON.stringify([{ kiri: "Syahadat", kanan: "1" }, { kiri: "Shalat", kanan: "2" }, { kiri: "Zakat", kanan: "3" }, { kiri: "Puasa", kanan: "4" }, { kiri: "Haji", kanan: "5" }]), kesulitan: "Mudah", kisiKisi: "Rukun Islam", mediaUrl: "", createdAt: now() },
  ];
  await d.insert(questionBanks).values(qs);
  await d.insert(examSessions).values([
    { nama: "Seleksi Masuk Gelombang 1", mapel: "Seleksi Masuk", tanggal: "2026-06-15", durasiMenit: 90, token: "CBT2026", status: "Aktif", createdAt: now() },
    { nama: "PAS Semester Ganjil", mapel: "PAS Semester Ganjil", tanggal: "2026-12-10", durasiMenit: 120, token: "PAS2026", status: "Aktif", createdAt: now() },
  ]);
  const sesi: any[] = await d.select().from(examSessions);
  const s1 = sesi.find((s: any) => s.token === "CBT2026");
  const s2 = sesi.find((s: any) => s.token === "PAS2026");
  if (s1) {
    for (const n of ["PPDB-2026-0001", "PPDB-2026-0002", "PPDB-2026-0003", "PPDB-2026-0006"]) {
      const r = regs.find((x) => x.nomor === n)!;
      await d.insert(examParticipants).values({ sessionId: s1.id, nomorPendaftaran: n, nama: r.nama, sudahUjian: 0, nilai: null, createdAt: now() });
    }
  }
  if (s2) {
    for (const n of ["PPDB-2026-0001", "PPDB-2026-0002"]) {
      const r = regs.find((x) => x.nomor === n)!;
      await d.insert(examParticipants).values({ sessionId: s2.id, nomorPendaftaran: n, nama: r.nama, sudahUjian: 0, nilai: null, createdAt: now() });
    }
  }
  return { seeded: true };
}
