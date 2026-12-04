# CINEMATOGRAPHY — bekal sutradara (prinsip, bukan aturan)

Dibaca sutradara sebelum S3 dan S5. Batas yang tidak boleh dilanggar ada di `RULES.md` HARD LIMITS; di sini hanya selera.

## Gerak
- **Gerak kamera punya motivasi**: subjek bergerak, kata baru jatuh, atau penonton harus menemukan sesuatu. Gerak
  tanpa alasan terbaca sebagai pengisi dan melemahkan gerak yang berarti. Kalau tidak ada alasan: `hold` atau `drift`.
- **Kecepatan mengikuti energi VO.** Kalimat cepat dan panik → push, whip, crash pendek. Kalimat pelan dan sedih →
  drift, rise, pull panjang. Kamera yang lebih tenang dari suaranya terasa mati; yang lebih ribut terasa murahan.
- **Cepat tapi halus**: ease in/out di setiap gerak, antisipasi kecil sebelum gerak besar, overshoot lalu menetap.
  Mata membaca gerak yang punya awal dan akhir; gerak linear terasa seperti mesin.
- **Gerak mulai di kata.** Push yang mulai tepat di kata kunci membuat kata itu terasa ditekan.
- **Kamera bebas**: tinggi dan sudut dipilih per beat (top-down untuk peta dan rencana, rendah untuk kuasa atau
  ancaman, tinggi untuk kecil dan sendirian). Tidak ada default setinggi mata.

## Angka kamera (ganti ease saja tidak terlihat di HP; mc-rarest-mob draft4)
- **punch ≥ 0.25** di kata; **push ≥ 0.2 dalam ≤ 20 f** (`expoOut`/`cubicOut`) lalu `drift`; figur berjalan tetap →
  truck/track `linear`. **Tidak ada > 1.5 s tanpa gerak terlihat** (gate WARN `STATIC`); kartu yang sengaja diam →
  tag `hold` / `hold@a-b`. Bukti = `clips.mjs ... --vs <draft lama>`: tak terlihat di situ = belum berubah.

## Ukuran dan urutan
- **Kontras ukuran antar shot.** Dua shot bersebelahan dengan ukuran, sudut, dan tinggi sama terasa seperti jump cut
  yang salah. Ganti minimal dua dari ketiganya.
- **Establishing sebelum detail.** Penonton harus tahu di mana mereka berada sebelum close-up; tanpa itu close-up
  tidak punya arti. Pengecualian yang disengaja: hook dibuka dengan detail misterius, lalu dibuka lebar.
- **Ritme per sekuens.** Sekuens yang memuncak makin rapat dan makin dekat; sekuens yang menjelaskan boleh lebih
  lebar dan lebih lama. Panjang shot mengikuti kalimat dan energinya, bukan angka detik.
- **Twist mendapat gambar terkuat**: sudut yang belum pernah dipakai, ditahan cukup lama untuk dibaca. Jangan potong
  tepat saat penonton baru mengerti.
- **Close-up wajah di momen emosi**; wajah harus jelas (tidak tertutup, tidak terpotong frame).

## Sambung
- **Potong saat ada aksi** (tangan bergerak, blok jatuh, kepala menoleh): gerak menyembunyikan potongan.
- **Kosakata transisi** (bukan daftar tertutup): HC = potong keras di kata (default untuk "But / Then / So"), SD =
  dissolve 6 f, XD = dissolve 12 f (waktu berlalu, mimpi, bayangan), match cut (bentuk atau gerak yang sama di dua
  tempat), whip ke potong (energi pindah tempat). Dissolve membuat aliran lembut; jangan dipakai di momen kejut.
- **Arah layar konsisten**: yang berjalan ke kanan tetap ke kanan sampai cerita membaliknya; arah pandang di
  shot A menunjuk ke subjek shot B.
- **Penutup menyambung ke hook** kalau cerita loop: kamera akhir = kamera awal, grade bertemu di frame 0.

## Komposisi 9:16
- **Kedalaman ditumpuk vertikal** (frame sempit): depan di bawah, tengah di tengah, belakang di atas. Foreground
  (atap, pagar, daun) membuat wide shot tidak terasa seperti peta kosong.
- **Subjek terbaca di layar HP**: butuh ukuran (`compose min`) atau jumlah (`count`); tembok/langit kosong tidak bercerita.
- **Zona aman Shorts** (HARD LIMITS 4): kanan dan bawah tertutup UI, caption di ±71 % tinggi.

## Gerak autokey: kapan cocok
| Gerak | Cocok untuk |
|---|---|
| hold / drift | dialog, membaca informasi, jeda emosi; drift = tetap hidup |
| push / pull | push = mendekat ke rahasia atau keputusan; pull = konsekuensi, sendirian |
| orbit / arc | memperlihatkan bentuk benda atau hubungan dua figur; arc = menutup ke subjek |
| pan / whip | pan = pindah perhatian pelan; whip = pindah cepat ke subjek berikut, sering diakhiri potong |
| tilt / rise / drop / crane | ukuran tinggi (menara, tembok), naik ke gambaran besar, turun ke detail |
| truck / track | ikut berjalan, paralaks lewat foreground |
| reveal | subjek mengecil ke dunianya: skala, akibat, akhir sekuens |
| zoom / crash / punch | zoom = perhatian; crash = kejut; punch = beat, lelucon, pukulan (mulai di kata) |
| dolly_zoom / handheld | ngeri, sadar tiba-tiba (sekali per video) / tegang, sudut pandang tokoh |

Prinsip mana pun boleh dilanggar kalau beat-nya menuntut.
