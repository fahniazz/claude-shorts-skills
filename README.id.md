# Claude Shorts Skills (Bahasa Indonesia)

[English](README.md) · **Bahasa Indonesia**

Empat *skill* [Claude Code](https://claude.com/claude-code) (juga jalan di Codex dan Antigravity) untuk bikin video pendek vertikal (YouTube Shorts, TikTok, Reels) langsung di PC sendiri:

| Skill | Gunanya |
|---|---|
| [`cartoon-3d-short`](skills/cartoon-3d-short) | Video cerita kartun 55–70 detik: karakter 2D di dunia 3D. Dari naskah, voice-over, kamera, akting, suara, sampai render final. |
| [`captions`](skills/captions) | Caption yang pas dengan suara narasi, sebagai klip green screen terpisah untuk After Effects / CapCut. |
| [`minecraft-shorts`](skills/minecraft-shorts) | Naskah short Minecraft (Inggris & Indonesia) dengan formula "Apa jadinya kalau...?" dan "cara kamu menemukan X". |
| [`minecraft-story`](skills/minecraft-story) | Video cerita Minecraft 2:15 "In this world / In this town", dibangun lewat kode dan beberapa agent sekaligus. |

Repo ini juga berisi [**engine Minecraft**](engines/minecraft) yang dipakai video-video Minecraft itu (renderer three.js di Remotion). Engine-nya **tanpa tekstur Minecraft**: kamu ekstrak sendiri dari Minecraft Java milikmu (`python -I tools/mc_extract.py --jar <file .jar>`), dan teksturnya tetap di PC-mu. Cara pakainya ada di [README engine](engines/minecraft/README.md).

Bukan AI video generator: gambarnya di-*render* dengan three.js di dalam [Remotion](https://www.remotion.dev/).

## Video yang dibuat dengan skill ini

<p align="center">
  <a href="https://www.youtube.com/shorts/SyGejh7OGvc"><img src="docs/demo/cut-the-rope.gif" width="190" alt="Cut the Rope"></a>
  <a href="https://www.youtube.com/shorts/-dr5RuXq-is"><img src="docs/demo/invented-electricity.gif" width="190" alt="How You Invented Electricity"></a>
  <a href="https://www.youtube.com/shorts/JcwlOpPGPBg"><img src="docs/demo/saved-by-the-stink.gif" width="190" alt="Saved by the Stink"></a>
  <a href="https://www.youtube.com/shorts/D0rqckAfzV8"><img src="docs/demo/invented-lighthouse.gif" width="190" alt="How You Invented the Lighthouse"></a>
</p>
<p align="center">
  <a href="https://www.youtube.com/shorts/ZavYvrUcA8Q"><img src="docs/demo/mc-upgrade-rumah.gif" width="190" alt="Upgrade Rumah Minecraft Sampai Kebablasan (1,8 jt views)"></a>
  <a href="https://www.youtube.com/shorts/XpcNSQ6TjC8"><img src="docs/demo/mc-jatuh-1000-block.gif" width="190" alt="JATUH 1000 Block di minecraft TANPA WATER BUCKET (1,1 jt views)"></a>
  <a href="https://www.youtube.com/shorts/eViAtHJ07Bk"><img src="docs/demo/mc-babies-are-mined.gif" width="190" alt="In This Town, Babies Are Mined, Not Born (298 rb views)"></a>
  <a href="https://www.youtube.com/shorts/d7sj_vHCgCc"><img src="docs/demo/mc-menghentikan-petir.gif" width="190" alt="Cara Menghentikan Petir di minecraft (145 rb views)"></a>
</p>
<p align="center"><i>Baris atas: short kartun 3D. Baris bawah: short Minecraft. Klik klipnya untuk nonton short lengkapnya di YouTube.</i></p>

Semua frame di-*render* di PC rumahan dengan three.js di dalam Remotion; tanpa AI video generator, tanpa stock footage.

### Paling banyak ditonton

| Views | Short | Channel |
|---:|---|---|
| **1,8 jt** | [Upgrade Rumah Minecraft Sampai Kebablasan](https://www.youtube.com/shorts/ZavYvrUcA8Q) | iFanz (Indonesia) |
| **1,1 jt** | [JATUH 1000 Block di minecraft TANPA WATER BUCKET](https://www.youtube.com/shorts/XpcNSQ6TjC8) | iFanz (Indonesia) |
| **708 rb** | [Bagaimana Kamu Menemukan Mob Farm di Minecraft](https://www.youtube.com/shorts/8Be9LLauxv8) | iFanz (Indonesia) |
| **298 rb** | [In This Town, Babies Are Mined, Not Born](https://www.youtube.com/shorts/eViAtHJ07Bk) | RubyBlocked (Inggris) |
| **145 rb** | [Cara Menghentikan Petir di minecraft](https://www.youtube.com/shorts/d7sj_vHCgCc) | iFanz (Indonesia) |

<sub>Jumlah views YouTube per 3 Desember 2026.</sub>

### Video lain yang dibuat dengan skill ini

| Channel | Video |
|---|---|
| [UntoldAnimation](https://www.youtube.com/@UntoldAnimationYT) (Inggris, `cartoon-3d-short`) | [Why Perfect Escape Tunnels Collapse](https://www.youtube.com/shorts/WZYyPAWdEp4) · [The Ships That Climbed a Hill](https://www.youtube.com/shorts/Gdv81sMPrAI) · [The Plumber Who Held the Door for the Mona Lisa Thief](https://www.youtube.com/shorts/pZ3_YFUlHmw) · [Stopped by Thin Air](https://www.youtube.com/shorts/dZ-4eEUPRvQ) · [The Thief Who Died On Time](https://www.youtube.com/shorts/RD29XwYLITE) · [The Thief Who Cried Wolf](https://www.youtube.com/shorts/xkngcssRhjw) |
| [RubyBlocked](https://www.youtube.com/@RubyBlocked) (Inggris, Minecraft) | [In This Town, Babies Are Mined, Not Born](https://www.youtube.com/shorts/eViAtHJ07Bk) · [In This Town, Forgotten Blocks Vanish](https://www.youtube.com/shorts/eRC9rXeqTPQ) (`minecraft-story`) · [How You Invented the Cobblestone Generator](https://www.youtube.com/shorts/pE9Wfs5ZrcA) · [How You Invented the Mob Farm](https://www.youtube.com/shorts/CXSxaww4vPU) |
| [iFanz](https://www.youtube.com/@iFanzYT) (Indonesia, Minecraft) | [Upgrade Rumah Minecraft Sampai Kebablasan](https://www.youtube.com/shorts/ZavYvrUcA8Q) · [JATUH 1000 Block di minecraft TANPA WATER BUCKET](https://www.youtube.com/shorts/XpcNSQ6TjC8) · [Bagaimana Kamu Menemukan Mob Farm di Minecraft](https://www.youtube.com/shorts/8Be9LLauxv8) · [Cara Menghentikan Petir di minecraft](https://www.youtube.com/shorts/d7sj_vHCgCc) |

## Yang perlu disiapkan

- PC/laptop (Windows 10/11, macOS, atau Linux). Skill ini dibuat dan dites di **Windows 11**.
- Langganan Claude yang bisa memakai Claude Code (Pro atau di atasnya).
- Ruang disk kosong beberapa GB untuk Node, Remotion dan hasil render.

## Cara pasang (langkah demi langkah)

Semua perintah di bawah diketik di **PowerShell** (Windows: tekan Start, ketik `PowerShell`, Enter). Pengguna Mac: lihat [Cara pasang di macOS](#cara-pasang-di-macos).

### 1. Pasang alat dasarnya

```powershell
winget install Git.Git
winget install OpenJS.NodeJS.LTS
winget install Python.Python.3.12
winget install Gyan.FFmpeg
```

Tutup PowerShell lalu buka lagi supaya perintah barunya dikenali. Cek dengan `node -v` (harus 20 ke atas).

### 2. Pasang Claude Code

```powershell
irm https://claude.ai/install.ps1 | iex
```

Tutup PowerShell lalu buka lagi, jalankan `claude` sekali, lalu login dengan akun Claude kamu. Installer resmi ini tidak butuh npm dan Claude Code akan update sendiri. Cara pasang lainnya ada di [dokumentasi resmi](https://code.claude.com/docs/en/setup).

### 3. Ambil repo ini

```powershell
git clone https://github.com/fahniazz/claude-shorts-skills
```

### 4. Pasang skill

```powershell
node claude-shorts-skills\install.mjs
```

macOS / Linux:

```bash
node claude-shorts-skills/install.mjs
```

Perintah ini menautkan semua skill ke folder skill Claude Code, Codex dan Antigravity (lihat [Agent lain](#agent-lain-codex-antigravity)), sekaligus memasang agent `minecraft-story` untuk Claude Code. Nanti cukup `git pull` untuk memperbarui semuanya. Setelah itu mulai sesi baru.

### Agent lain (Codex, Antigravity)

Skill di repo ini memakai format terbuka [Agent Skills](https://agentskills.io) (folder berisi `SKILL.md`), jadi folder yang sama juga jalan di agent lain. Bedanya hanya folder yang dibaca tiap agent:

| Agent | Folder skill pribadi | Folder per project |
|---|---|---|
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex | `~/.agents/skills/` | `.agents/skills/` |
| Antigravity | `~/.gemini/config/skills/` | `.agents/skills/` |

`node install.mjs` mengisi ketiganya. Opsi yang berguna (`node install.mjs --help` untuk semuanya):

- `--target codex,antigravity`: hanya agent ini.
- `--only captions,cartoon-3d-short`: hanya skill ini.
- `--copy`: salin, bukan tautan, kalau folder clone mau dihapus (jalankan ulang tiap update).
- `--dest <folder>`: folder lain, misalnya `.agents/skills` milik sebuah project, dengan satu `--target`.

`minecraft-story` **hanya untuk Claude Code**: skill ini menjalankan sub-agent dan hook Claude Code, jadi installer melewatinya untuk Codex dan Antigravity. `minecraft-shorts` membaca dua catatan darinya (`VOICE.md`, `SERIES_LOG.md`); di Codex atau Antigravity tambahkan dengan `node install.mjs --include-claude-only --only minecraft-story`.

Instruksi repo ini ada di [`AGENTS.md`](AGENTS.md), yang dibaca Codex dan Antigravity; `CLAUDE.md` hanya mengimpornya.

### 5. Siapkan project Remotion

Video kartun dan caption di-*render* di project Remotion:

```powershell
npx create-video@latest
cd nama-project-kamu
npm install @remotion/three three @react-three/fiber
```

### 6. Pakai!

Di dalam folder project, jalankan:

```powershell
claude
```

Ketik `/` untuk melihat daftar skill (misalnya `/cartoon-3d-short`), atau langsung minta:

> *"Pakai skill cartoon short, bikin short tentang orang pertama yang menemukan rem lift."*

## Cara pasang di macOS

> Sudah dites di macOS (Apple Silicon / M1 Pro, arm64) untuk `cartoon-3d-short`, `captions`, `minecraft-story`, dan `engines/minecraft`. Kalau ada yang error di Mac lain atau Linux, laporkan di [issue #5](https://github.com/fahniazz/claude-shorts-skills/issues/5) 🙏

Buka **Terminal** (tekan `Cmd + Spasi`, ketik `Terminal`, Enter), lalu jalankan:

**1. Pasang Homebrew dan alat dasarnya** (lewati baris pertama kalau Homebrew sudah ada)

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install git node python ffmpeg
pip3 install pillow numpy
```

**2. Pasang Claude Code**, lalu jalankan `claude` sekali dan login

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**3. Ambil repo ini dan pasang skill-nya**

```bash
git clone https://github.com/fahniazz/claude-shorts-skills
node claude-shorts-skills/install.mjs
```

**4. Siapkan project Remotion, lalu pakai**

```bash
npx create-video@latest
cd nama-project-kamu
npm install @remotion/three three @react-three/fiber
claude
```

**Catatan macOS:**
- **Browser & GL:** Script render otomatis memakai Google Chrome di `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` kalau terpasang (atau isi `CHROME_PATH`, kalau tidak akan memakai browser bawaan Remotion). Default `REMOTION_GL=angle` jalan normal di Apple Silicon.
- **Python:** Jalankan script Python dengan `python3` di macOS (script QA/render Node sudah otomatis memilih `python3` di non-Windows, atau bisa diganti lewat `PYTHON`).
- **TypeScript (`tsconfig.json` untuk template rail):** Project baru dari `create-video` butuh `"resolveJsonModule": true`, `"noUnusedLocals": false`, dan `"exclude": ["remotion.config.ts", "scripts"]` (contoh siap pakai ada di [`skills/cartoon-3d-short/templates/tsconfig.json`](skills/cartoon-3d-short/templates/tsconfig.json)).
- **Caption:** `captions.py` otomatis memakai Arial Black bawaan macOS; pakai `--font` kalau mau font lain.
- **Folder sementara:** Opsional atur `REMOTION_TMP=.tmp` agar cache bundle Remotion mudah dibersihkan.

## Linux (belum dites)

Belum ada yang me-render short penuh di Linux, jadi anggap ini titik awal dan laporkan hasilnya di [issue #5](https://github.com/fahniazz/claude-shorts-skills/issues/5) 🙏

- **Claude Code:** `curl -fsSL https://claude.ai/install.sh | bash`, lalu langkahnya sama seperti macOS, tapi pakai `apt` (contoh: `sudo apt install git python3 python3-pip ffmpeg`, plus Node 20+ dari [nodejs.org](https://nodejs.org/)).
- **Browser:** script render otomatis memakai Google Chrome di `/usr/bin/google-chrome` atau `/usr/bin/chromium` kalau ada (atau isi `CHROME_PATH`). Kalau tidak ada, Remotion mengunduh browser sendiri yang butuh beberapa library sistem, lihat [Linux dependencies](https://www.remotion.dev/docs/miscellaneous/linux-dependencies).
- **GL:** kalau `angle` gagal, coba `REMOTION_GL=angle-egl` (GPU) atau `REMOTION_GL=swangle` (tanpa GPU, jauh lebih lambat).

## Kalau ada masalah

- `winget` / `node` / `git` / `claude` tidak dikenal → tutup dan buka lagi PowerShell, atau restart PC.
- Dulu pasang Claude Code lewat `npm install -g @anthropic-ai/claude-code` lalu error? Pakai installer `irm https://claude.ai/install.ps1 | iex` di atas saja.
- Skill tidak muncul → pastikan foldernya ada di `C:\Users\<nama>\.claude\skills\`, lalu mulai sesi `claude` baru.
- Masih error? Laporkan di tab [**Issues**](https://github.com/fahniazz/claude-shorts-skills/issues): tulis OS, perintah yang dijalankan, dan pesan error lengkapnya.

## Terima kasih, kontributor 🙌

- [@vugn](https://github.com/vugn): dukungan macOS, dites di Apple Silicon.
- [@FSA-G](https://github.com/FSA-G): path dokumen yang netral, `short_qa.py --help`, dan cek TypeScript engine Minecraft di CI.
- [@tun1r](https://github.com/tun1r): `--help` untuk `words_from_voice.py`, `contact_sheet.py` dan `beat_sheet.py`.
- [@Divyanshgupta2580](https://github.com/Divyanshgupta2580): cek link README (lychee) di CI.
- [@cloudgpuapp](https://github.com/cloudgpuapp): `--help` untuk `fx_diff.py`, `look_compare.py` dan `hdr_sky.py`.
- [@Carlos-Soares706](https://github.com/Carlos-Soares706): satu helper pencari Chrome untuk semua script render, dan template bug report.
- [@Primo2004](https://github.com/Primo2004): phantom, obor di tangan, kedip, player di kasur dan gunting domba di engine Minecraft.

## Suka? Kasih ⭐

Login ke GitHub, buka [halaman repo ini](https://github.com/fahniazz/claude-shorts-skills), lalu klik tombol **⭐ Star** di kanan atas. Itu sangat membantu project ini 🙏

Mau ikut mengembangkan? Baca [CONTRIBUTING.md](CONTRIBUTING.md) (bahasa Inggris). Lisensi: [MIT](LICENSE).
