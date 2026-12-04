---
name: minecraft-story
description: Bikin video cerita Minecraft format "In this world / In this town" (fiktif, vertikal) yang dirender penuh di Remotion + three.js tanpa membuka game. Satu sutradara (sesi utama) memimpin - script dari user dikunci apa adanya (atau ditulis sekali dari ide) → cast + VO terkunci → shotlist → dunia W0 → STORYBOARD bergambar (gate) → keying per section paralel + rencana suara → draft (gate) → final 60 fps (1080p atau 2K, ditanya di S0) + stems + captions + paket publish. Durasi = durasi VO. Pakai saat user minta video cerita Minecraft "in this world/town" atau explainer Minecraft bercerita ("The rarest mob in Minecraft...").
---

# Minecraft Story — satu sutradara, storyboard dulu

Kamu **SUTRADARA**. Semua keputusan kreatif milikmu: shotlist, storyboard, kamera, transisi, arah suara. Subagent
hanya mengeksekusi. Hanya ada dua gate: **STORYBOARD** dan **DRAFT**. Di luar itu berhenti hanya untuk hal yang
memakai uang (kredit ElevenLabs, layanan berbayar) atau kalau engine tidak ada (R0).

Baca dulu: `RULES.md` (HARD LIMITS + format script). Sebelum S3 dan S5: `CINEMATOGRAPHY.md`. Fitur engine:
`ENGINE_API.md`. `gold/LESSONS.md` + `gold/ANTI.md` sebelum S3.

`SKILL = ~/.claude/skills/minecraft-story`. Semua perintah dijalankan dari root repo (tempat
`projects/`). Skrip `scripts/mcshort/` dan `scripts/mccheck/` ada di repo; skrip `SKILL/scripts/` ada di skill.

## Agent
| Agent | Model | Kapan | Menulis |
|---|---|---|---|
| sutradara (sesi utama) | model sesi | selalu | semua file kreatif + blocking |
| `script-writer` | opus | S1, hanya kalau user tidak memberi script | SCRIPT.md |
| `formula-analyst` | opus | opsional, hanya kalau user memberi script referensi | FORMULA.md |
| `mc-builder` | opus | S4: role `world` selalu, role `fx` hanya kalau ada item BUILD | dunia, anchor, FX baru |
| `mc-keyer` | opus | S6, satu per section, semua dalam SATU pesan, background | key section-nya |
| `sound-designer` | sonnet | S6, paralel dengan keyer | `audio/SOUND_PLAN.md`, sumber SFX/musik |
| `packager-qa` | haiku | S8 | PUBLISH.md, captions.srt, QA.md |

Agent dipasang dengan `node SKILL/scripts/install.mjs`, cek `doctor.mjs` → 0 FAIL. Paralel dibagi **per section**
(potongan waktu), bukan per bidang: posisi figur dan lensa satu keputusan, jadi kamera tidak punya agent sendiri.

## Sesi, STATE, OWNER
Satu short = tiga sesi sutradara: **pre** (S0–S5, sampai GATE STORYBOARD), **build** (S6–S7, sampai GATE DRAFT),
**finish** (S8); dengan gate per section (S5 f) pre dan build bertumpuk. `projects/<slug>/STATE.md` (≤ 40 baris:
`Mode gate:`, `Format:`, `Final:`, gate yang lolos, keputusan user, yang terbuka, langkah berikut, biaya) ditulis
**setiap kali gate lolos atau keyer melapor**, karena konteks bisa habis kapan saja. Riwayat panjang masuk git, bukan
STATE. Biaya: `python scripts/mcshort/token_report.py since <mulai short>` di akhir S5, S7, S8 → STATE + satu baris ke
user. Sesi berikut membaca SKILL.md + STATE.md, bukan transcript lama. `projects/<slug>/OWNER` = sesi yang menulis.

## R0 — Engine (sekali per repo)
Harus ada engine Minecraft di repo (daftar file + cara pasang: `SKILL/README.md` bagian *Engine (R0)*). Tidak ada,
user tidak punya `.jar`, atau tes demo gagal → **BERHENTI** dan jelaskan (HARD LIMITS 8).

## S0 — Intake
`python scripts/gold/gold_check.py due` (ada yang due → tawarkan cek 7 hari dulu, lihat S8). Tanya SEKALIGUS:
1. Script: sudah ada (tempel / path) atau ditulis dari ide (+ script referensi kalau ada → `refs/`).
2. Skin: path PNG per karakter (nama file = id aktor = slug nama, mis. `ruby`, `kid1`).
3. Sumber VO: suara user (`audio/vo.wav`) atau ElevenLabs (minta OK sebelum memakai kredit).
4. Format: cerita "In this world/town" (tokoh, konflik, twist) atau explainer (fakta dibuka satu per satu, mis.
   "The rarest mob in Minecraft"). Menentukan hook, busur kamera, dan apakah ada tokoh utama.
5. Resolusi final: 1080p60 (default, render ±2× lebih cepat) atau 2K60 (1440×2560).
Tulis jawaban ke `STATE.md` (`Format:`, `Final:`). Yang sudah dijawab di prompt tidak ditanya lagi.

## S1 — Script
- **Dari user = TERKUNCI.** Simpan apa adanya ke `SCRIPT.md` (format RULES.md). Tidak dinilai, tidak dianalisa;
  kalimat yang sulit divisualkan = tugas shotlist, bukan alasan mengusulkan revisi.
- **Tidak ada script**: `script-writer` satu kali jalan (dengan FORMULA.md dari `formula-analyst` kalau user memberi
  referensi). User membaca, lanjut. Revisi hanya kalau user minta.
- Satu baris info: `node SKILL/scripts/word_count.mjs projects/<slug>/SCRIPT.md` (kata + estimasi), dan satu baris
  `SERIES_LOG.md` (+ satu baris peringatan kalau mirip 3 short terakhir). Tidak pernah memblokir.

## S2 — Cast + VO
1. `CAST.md`: id | skin | tinggi | peran | ciri yang wajib terbaca. Cek skin:
   `node SKILL/scripts/check_skin.mjs projects/<slug>/assets/skins/`.
2. `audio/vo.wav`: suara user, atau ElevenLabs setelah OK. VO mengalir; jeda panjang dipotong lembut dari suaranya.
3. `audio/words.json` (`[{w,s,e}]`) dari alignment audio asli (`python scripts/words_from_voice.py` / faster-whisper),
   bukan dibagi rata. ElevenLabs: cek kata di akhir kalimat (sering 0.3–0.6 s terlambat). Frame = `round(s*30)`.
4. `audio/TIMING.md` per beat. Durasi video = durasi VO terkunci (`word_count.mjs --audio` sebagai info).

## S3 — Shotlist (isi saja, belum gaya)
`SHOTLIST.md` menjawab "apa yang penonton lihat di kata ini". Kamera dan framing TIDAK diputuskan di sini.
- **World W0**: satu dunia bersama (tanpa set palsu per shot): zona dengan koordinat, arah depan, titik berdiri,
  tabel **Stages** (varian blok per tahap cerita). Nama anchor/kamera ditulis dalam backtick (`ruby_plaza`, `HIGH`).
- **Cast**: id kanonik (sama dengan CAST.md).
- **Shots**: `| id | beat | a-b (n f) | @word(f) ... | where | trans | picture | cast | build |`: `a-b` dari
  `words.json`, bersambung dari frame 0; `where` = zona/anchor W0; `trans` = `-` sampai S5; `picture` = APA yang
  terlihat; `build` = EXISTS (ENGINE_API "FX already built") / REUSE (FX.md short lama) / BUILD `R1..Rn` (baru).
- Cek mekanis: `python scripts/mcshort/check_shotlist.py <slug>` (cue vs words.json, celah/tumpang tindih, anchor +
  cast dikenal). FAIL diperbaiki sendiri sampai 0 FAIL. Tidak ada skor.

## S4 — Dunia + FX
1. `python scripts/mcshort/new_project.py <slug>` → `anim/project.json` (section ≤ 5 shot; geser batasnya ke batas
   sekuens kalau perlu), `anim/autokey.json` (kerangka), `anim/hooks.py`, `anim/KEYING_BRIEF.md` (isi bagian cerita,
   ≤ 1.5k token), dua baris composition untuk `src/Root.tsx`: **tempel sekarang** (`grep -n '"<Comp>"' src/Root.tsx`);
   draft/final butuh composition dengan durasi short ini (hanya salinan tes `_sbtest` boleh numpang, catat di STATE).
2. `subagent_type: mc-builder`, background, satu pesan: `<slug> world` (selalu) dan `<slug> fx` + id item BUILD
   (hanya kalau ada). Hasil: W0 + varian stage, `sets/anchors.json`, SETS.md, still bukti; FX baru + FX.md.
   Kartu yang butuh baris `FX_BACKLOG.md` (`grep -n '^| B'`) → item BUILD dengan id itu; baris backlog lain tidak
   dibangun kecuali user minta.
3. Setelah builder: `python scripts/mcshort/catalog.py` (ENGINE_API ikut fitur baru), cek `git status`/diff,
   `python scripts/mccheck/sets.py <slug>` → 0 FAIL, `check_shotlist.py <slug>` lagi (anchor sekarang dari anchors.json).

## S5 — Storyboard (inti; sutradara sendiri)
**a. Sekuens.** Bagi video jadi 3–6 sekuens. Tiap sekuens: satu ide visual (mis. "kamera makin rendah dan dekat,
ruang makin sempit"), energi kamera, look, ritme ukuran shot. Tulis juga **busur kamera** seluruh video: bagaimana
gambar berubah dari hook ke twist ke penutup.

**b. Kartu per shot** di `STORYBOARD.md`:
```
### S12 · f 1840–1921 · "...the WALL starts to crack"
Tujuan   : satu kalimat, apa yang harus dipahami atau dirasakan penonton
Subjek   : apa yang wajib terbaca di layar HP
Frame    : komposisi awal → komposisi akhir
Kamera   : dari mana, gerak, mulai di kata apa, alasan geraknya
Staging  : siapa di mana, hadap ke mana; lapisan depan / tengah / belakang
Look     : waktu, cahaya, grade
Sambung  : transisi masuk + kenapa; kaitan ke shot sebelum/sesudah (arah layar, arah pandang, match cut)
Suara    : SFX atau perubahan musik yang jatuh di shot ini
```
Transisi kartu ditulis juga ke kolom `trans` SHOTLIST (HC / SD / XD).

**c. Blocking.** Tiap kartu langsung jadi entri di `anim/autokey.json`: `cam` (`from` + `move`/`moves`, mulai di
`@word`), `figs` di anchor dengan `facing`/`look`, `compose` (see / min / count / open) sesuai Subjek kartu, `raw` untuk
look. **Belum ada act.** Lalu:
```
python scripts/mcshort/autokey.py <slug> --spec projects/<slug>/anim/autokey.json --base storyboard
python scripts/mcshort/keys.py board <slug>
node   scripts/mcshort/render_key.mjs <slug> storyboard
python scripts/mcshort/keys.py boardsheet <slug>
```
Baris pertama mengunci semua shot dan menjalankan gate (FAIL teknis diperbaiki sekarang). Hasil: `board_*.png`
berurutan cerita; per shot still `a` (awal), ≤ 2 still `m-<kejadian>` (label cyan: bolt, wave, pintu, titik `see`
bernama) dan `z` (akhir). Kejadian tanpa still tengah tidak dipasang di blocking. Ulang sebagian: `autokey.py <slug>
31-39 ...` (shot lain dipertahankan; `--fresh` = placeholder). Sid: `26,27`, `26 27`, `26-30`; sid tak dikenal = FAIL.

**c2. Kelayakan kartu (sebelum d).** Board hanya menunjukkan awal dan akhir shot; kartu yang tidak bisa dieksekusi
baru ketahuan di keying (_sbtest: 5 dari 9 kartu diubah keyer). Buktikan setiap kartu bisa jalan sekarang:
- Setiap hal di **Subjek** = satu entri `compose.see` di frame saat ia harus terbaca (`"f": ["@word", ...]`): figur
  dengan `id` + `min`, benda/tempat dengan `name` + `at`. Kerumunan = `count`.
- Kejadian di tengah shot yang diandalkan kartu (bolt, wave, pintu, patch, ledakan) = di `raw` pada `@word`-nya, plus
  satu `see` titik di frame itu, supaya gate mengecek ia terlihat, tidak terhalang, dan di dalam safe zone.
- Gate base `storyboard` 0 FAIL termasuk SEE / SEE_SMALL / COUNT. Subjek yang tidak bisa lulus = **ubah kartunya
  sekarang** dan sebut di GATE sebagai "kartu diubah", jangan diserahkan ke keyer.
- Ukuran benda yang terlihat dari dekat (grid, item, rod di depan lensa) dicek di still akhir, bukan ditebak.

**d. Nilai board sendiri sebelum menunjukkan** (pertanyaan, bukan checklist):
- Dengan suara dimatikan, apakah ceritanya terbaca dari gambar saja?
- Ada dua shot bersebelahan yang terlihat sama (ukuran, sudut, tinggi kamera)?
- Subjek tiap shot terbaca dalam ukuran layar HP?
- Penonton tahu di mana mereka berada sebelum masuk close-up?
- Twist mendapat gambar paling kuat di video?
Perbaiki kartu + blocking, render ulang hanya shot yang berubah (`render_key.mjs <slug> storyboard <sid,sid>`).
Gerak berisiko (whip, crash, orbit cepat, push besar dekat figur): still tidak memperlihatkan kecepatan, jadi lihat
klipnya: `node scripts/mcshort/clips.mjs <slug> storyboard <sid,sid>` → `out/<slug>/storyboard/clips/<sid>.mp4`.

**e. GATE STORYBOARD:** tunjukkan board + ringkasan sekuens + busur kamera + 3 shot paling berisiko. Setelah user
setuju: `SHOTLIST.md`, `STORYBOARD.md`, `anim/autokey.json`, `SCRIPT.md`, `CAST.md`, `audio/` jadi **BACA SAJA**.
Akhiri sesi "pre".

**f. Kapan berhenti (aturan gate).** Dua mode, dicatat di STATE.md baris `Mode gate:`.
- **Per section (default).** Busur kamera + sekuens disetujui sekali di awal (board kosong boleh, cukup teks). Lalu
  tiap section: kartu → blocking → c2 → board → GATE section itu; setelah OK keyer-nya jalan di background (S6)
  sambil section berikut dibuat. Kartu yang sudah OK = BACA SAJA tanpa bertanya.
- **Tanpa berhenti.** User bilang "langsung kerjakan", "terus saja", "jangan berhenti" → sisa storyboard + keying
  jalan tanpa gate; STATE: `Mode gate: tanpa berhenti sejak section <n> (user, <tanggal>)`. Di akhir satu laporan:
  semua board + kartu yang diubah. Tetap BERHENTI kalau: Tujuan/Subjek kartu harus berubah, beat cerita dihapus,
  HARD LIMIT tidak bisa dipenuhi, kredit berbayar, atau hapus/timpa file milik user.
- **GATE DRAFT selalu berhenti**, di mode apa pun.

## S6 — Keying ‖ rencana suara (satu pesan, semua background)
- `subagent_type: mc-keyer`, satu per section, prompt baris 1 = `<slug> <n>` (+ catatan kalau perlu): blocking →
  `anim/autokey/sec<n>.json` + akting, timing, FX, gerak halus; ukuran, sudut, subjek, tujuan kartu tetap.
- `subagent_type: sound-designer`, prompt `<slug>`, sekali untuk seluruh video setelah semua kartu disetujui:
  `audio/SOUND_PLAN.md` (peta musik, SFX + sumber, cue di `@word`/kejadian). Kartu berubah sesudahnya → lagi dengan
  baris 2 `shots <sid,sid>`.
- Shot terbuka di laporan keyer → mc-keyer BARU untuk sisanya (`out/<slug>/key-<n>/STATUS.txt`). "NEW features
  needed" → satu baris `FX_BACKLOG.md` per kebutuhan (ada → tambah sid ke "Seen in"); shot dikunci dengan workaround.
- Semua section selesai: `python scripts/mcshort/build.py <slug> --base short` → gate seluruh short 0 FAIL. WARN
  `STATIC` (≥ 1.5 s tanpa gerak di layar) = kamera kurang hidup: beri gerak, atau tag `hold` kalau kartu memang diam.

## S7 — Draft
1. Gambar: `keys.py frames <slug> short` → `render_key.mjs <slug> short` → `keys.py sheet <slug> short`. Bandingkan tiap
   baris sheet dengan kartunya (bukan sekadar gate PASS). Shot meleset → mc-keyer baru untuk section itu dengan
   daftar perbaikan saja.
2. Suara.
   - **SFX = `python scripts/mcsound/cues.py <slug> --check`**: tabel `## Cues` SOUND_PLAN → frame dari words.json +
     direction.json (`06:bolts[0]`, `04:doors[0]+3`, `12:acts.ruby[panicJump]`, `07:waves[max]`). FAIL per baris
     (kata, kejadian, sumber tidak ada) → perbaiki barisnya atau sound-designer `shots <sid>`. 0 FAIL → tanpa
     `--check` → `audio/build/out/sfx_*.wav`, `sfx_cues.json`, `thunder_frames.json`. Gambar berubah → jalankan lagi.
   - Skor + mix masih per short (`score_<slug>.py`, `mix.py`, `dsp.py`/`inst_vsco.py` dari short terakhir yang mirip):
     `grep -n "<slug-lama>" audio/build/*.py` → semua path ke slug ini; skor ditulis ulang dari peta musik
     SOUND_PLAN; sumber musik di `audio/music/` + `SOURCE.md`.
   - Mix sementara (HARD LIMITS 16); jumlah cue di `MIX.md` = baris `sfx_cues.json`.
3. Draft 30 fps: `node scripts/render_draft.mjs <Comp> out/<slug>/draft/<slug>_draft1.mp4 projects/<slug>/audio/mix.wav`
   lewat Bash `run_in_background` (`<Comp>` = composition dari S4 langkah 1; tidak ada → tempel dulu, jangan numpang).
   Draft pertama lolos gate → `python scripts/mccheck/mcq.py gate <slug>/short --save-baseline`: sesudahnya gate hanya
   menghitung WARN baru. WARN yang disengaja → tag shot `ok:<RULE>` / `ok:<RULE>:<id>`.
4. **GATE DRAFT:** draft + daftar SFX (user mendengar langsung) + yang masih terbuka + biaya sejauh ini
   (`token_report.py since`). STATE.md diperbarui sebelum draft ditunjukkan. Akhiri sesi "build" setelah OK.
5. **Revisi.** Dulu `git commit` (titik kembali; jangan membuat folder `_backup_*`).
   - **Kecil** (kamera, timing, `amt`; ukuran, sudut, dan subjek tetap): sutradara mengedit `anim/autokey/sec<n>.json`
     sendiri → `build.py <slug> <n> --base key-<n>` 0 FAIL → `clips.mjs <slug> short <sid,sid> --vs <draft lama>` →
     tunjukkan klip `_vs` ke user (kiri lama, kanan baru). Perubahan yang tidak terlihat di `_vs` belum selesai.
   - **Lain** (akting, staging, FX, kartu): mc-keyer baru untuk section itu dengan daftar perbaikan saja.
   Lalu merge (`build.py --base short`), draft ulang.

## S8 — Final + paket
1. `node scripts/mcshort/render_final.mjs <slug> "<Judul upload>" --scale <1 | 1.3333>` (1080p | 2K, dari `Final:` di
   STATE; cek dulu `--dry`), Bash `run_in_background`: 60 fps per chunk, mux `stems/mix.wav`. File di
   `out/<slug>/final/` bernama judul upload, plus `stems/`.
2. Caption green-screen: skill `captions` dengan `--fps 60`, ukuran sama dengan final (2K: `--w 1440 --h 2560`).
3. `packager-qa` (Haiku): PUBLISH.md, captions.srt, QA.md.
4. `token_report.py since <mulai short>` → STATE.md dan ke user.
5. Gold loop: setelah user upload → `gold_check.py register <slug> <url> <tanggal> minecraft-story`. 7 hari kemudian:
   statistik Shorts (vidIQ 5 kredit, atau CSV YouTube Studio gratis) → `gold_check.py ingest <file>`; GOLD → ≤ 3
   baris `gold/LESSONS.md`, ANTI → 1 baris `gold/ANTI.md`.
