<div align="center">

# SIAKAD Guard Audit

**Dashboard pemantauan serangan siber real-time untuk Sistem Informasi Akademik (SIAKAD)**  
Dilengkapi mesin penilaian risiko berbasis aturan (*rule-based*), simulasi trafik interaktif, manajemen blokir IP firewall, dan pemetaan kontrol **COBIT 2019 DSS05**.

<p>
  <img src="https://img.shields.io/badge/React-19-0f5c5e?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8.3-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Recharts-3.11-c26b00?style=flat-square" alt="Recharts" />
  <img src="https://img.shields.io/badge/COBIT_2019-DSS05-0f7a4d?style=flat-square" alt="COBIT 2019 DSS05" />
</p>

<p>
  <a href="#fitur-utama">Fitur Utama</a> ·
  <a href="#instalasi--setup-lokal">Instalasi & Setup</a> ·
  <a href="#struktur-proyek">Struktur Proyek</a> ·
  <a href="#pemetaan-cobit-2019-dss05">COBIT DSS05</a> ·
  <a href="#catatan-simulasi">Catatan Simulasi</a>
</p>

</div>

---

## Tentang Aplikasi

**SIAKAD Guard Audit** adalah aplikasi web simulasi dan pemantauan keamanan siber yang dirancang untuk pembelajaran audit teknologi informasi dan demonstrasi operasional Manajer Audit TI pada ekosistem kampus (SIAKAD).

Aplikasi berjalan secara **mandiri di sisi klien** (*client-side*) menggunakan mesin penilaian aturan JavaScript untuk mensimulasikan trafik normal maupun serangan siber secara *real-time* tanpa memerlukan backend terpisah atau kunci API.

---

## Fitur Utama

### 1. Navigasi 4 Ruang Kerja
- **Ringkasan** — Tampilan utama berisi 5 KPI keamanan, grafik trafik *request* per menit, *gauge* skor keamanan (0–100), distribusi jenis serangan, tingkat keparahan, top IP penyerang, cuplikan *feed* insiden terbaru, matriks COBIT 2019 DSS05, dan ringkasan eksekutif otomatis.
- **Analitik** — Fokus visualisasi mendalam atas tren trafik, komposisi jenis ancaman, sebaran risiko, dan daftar IP penyerang teratas (klik IP untuk langsung menyaring log).
- **Log Insiden** — Tabel lengkap insiden dengan pencarian teks, tab filter (`Anomali`, `Kritis`, `Tinggi`, `IP Diblokir`, `Semua Event`), panel detail per event, dan daftar pengelolaan **IP Diblokir Otomatis (Firewall)** dengan fitur buka blokir manual.
- **Audit DSS05** — Pemetaan lengkap kontrol COBIT 2019 DSS05 beserta ambang pemicu, jumlah event, jumlah insiden kritis, status kepatuhan dinamis (`Aman` / `Waspada` / `Kritis`), dan rekomendasi Manajer Audit TI.

### 2. Kontrol Simulasi Real-Time
- **Mulai / Jeda Pemantauan** langsung dari bilah navigasi atas.
- **5 Skenario Trafik**:
  | Skenario | Deskripsi |
  | :--- | :--- |
  | `Campuran (normal + serangan)` | Trafik akademik harian diselingi lonjakan serangan acak. |
  | `Lalu lintas normal` | Aktivitas rutin kampus tanpa serangan. |
  | `Serangan DDoS / Flooding` | Lonjakan *request* per menit tinggi menuju endpoint KRS & login. |
  | `Brute Force Login` | Percobaan gagal autentikasi berulang dari IP eksternal/VPN publik. |
  | `Eksfiltrasi Data` | Unduhan volume besar pada transkrip, nilai, dan arsip dokumen. |
- **Pengatur Kecepatan** dari `1` hingga `5` event/detik.
- **Ekspor Log ke CSV** untuk analisis lanjutan di Excel/Sheets.
- **Reset Data** untuk mengosongkan seluruh event dan daftar blokir.
- **Tema Terang & Gelap** (*Light / Dark Mode*).

### 3. Mesin Penilaian Risiko (Rule-Based Engine)
Setiap event trafik dievaluasi secara instan berdasarkan 4 fitur utama:
1. **Request per menit (`reqPerMin`)** — Mendeteksi lonjakan trafik ekstrem (≥ 150 dan ≥ 200 req/mnt).
2. **Gagal login (`failedLogins`)** — Mendeteksi indikasi *brute force* (≥ 6 dan ≥ 10 percobaan gagal).
3. **Volume unduhan (`volumeMb`)** — Mendeteksi eksfiltrasi data sensitif (≥ 80 MB dan ≥ 140 MB).
4. **Asal jaringan (`origin`)** — Memberikan bobot risiko tambahan pada IP *VPN Publik* dan *Luar Negeri* dibandingkan *Lokal Kampus*.

Skor risiko akhir (`0–100`) diklasifikasikan ke dalam 4 tingkat keparahan:
- **0–44 (`Aman`)** — Trafik normal, diizinkan.
- **45–64 (`Sedang`)** — Dipantau ketat dan dicatat pada log audit.
- **65–84 (`Tinggi`)** — Tindakan mitigasi otomatis (blokir IP / kunci akun / putus sesi).
- **85–100 (`Kritis`)** — Eskalasi segera ke CISO & pemblokiran otomatis di firewall.

---

## Pemetaan COBIT 2019 DSS05

| Praktik | Fokus Kontrol | Ambang Pemicu Simulasi |
| :--- | :--- | :--- |
| `DSS05.01` | Proteksi malware & lalu lintas berbahaya | `reqPerMin >= 150` atau klasifikasi *DDoS / Flooding* |
| `DSS05.02` | Keamanan jaringan & konektivitas | Anomali berasal dari IP *VPN Publik* atau *Luar Negeri* |
| `DSS05.04` | Identitas & akses logis | `failedLogins >= 6` dalam satu siklus pantau |
| `DSS05.06` | Perlindungan data & dokumen sensitif | `volumeMb >= 80 MB` per event |
| `DSS05.07` | Pemantauan kerentanan & insiden keamanan | Aktif untuk setiap event anomali yang tercatat |

---

## Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript 7
- **Build Tool**: Vite 8.3
- **Styling**: Tailwind CSS 4.3 (`@tailwindcss/vite`)
- **Visualisasi Grafik**: Recharts 3.11 & gauge SVG kustom
- **Ikon**: Lucide React
- **Tipografi**: *Plus Jakarta Sans* & *IBM Plex Mono*

---

## Instalasi & Setup Lokal

### Prasyarat
- **Node.js** versi `18+` (disarankan `20 LTS` atau lebih baru)
- **npm** (atau package manager kompatibel seperti `bun` / `pnpm`)

### Langkah-Langkah

1. **Clone repository**
   ```bash
   git clone https://github.com/<username>/<nama-repo>.git
   cd <nama-repo>
   ```

2. **Install dependensi**
   ```bash
   npm install
   ```

3. **Salin file environment (opsional)**
   > Aplikasi ini berjalan penuh di sisi klien tanpa memerlukan API key. Langkah ini hanya diperlukan jika Anda berencana menambahkan integrasi server-side di kemudian hari.
   ```bash
   cp .env.example .env
   ```

4. **Jalankan server pengembangan**
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan secara default di:
   ```text
   http://localhost:3000
   ```

### Perintah yang Tersedia

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan Vite pada port `3000` (`--host=0.0.0.0`). |
| `npm run build` | Mengompilasi dan memaketkan aplikasi ke folder `dist/` untuk produksi. |
| `npm run preview` | Menjalankan pratinjau hasil *build* produksi secara lokal. |
| `npm run lint` | Menjalankan pemeriksaan tipe TypeScript (`tsc --noEmit`). |
| `npm run clean` | Menghapus direktori hasil *build* (`dist`). |

---

## Deployment

Hasil perintah `npm run build` adalah aplikasi statis (*Single Page Application*) di dalam folder `dist/`, sehingga mudah dideploy ke berbagai layanan seperti **Vercel**, **Netlify**, **Cloudflare Pages**, **GitHub Pages**, atau **Nginx**:

- **Build command**: `npm run build`
- **Output directory**: `dist`

---

## Struktur Proyek

```text
.
├── index.html                        # Entry HTML, metadata SEO & Google Fonts
├── package.json                      # Konfigurasi dependensi & skrip npm
├── tsconfig.json                     # Konfigurasi TypeScript
├── vite.config.ts                    # Konfigurasi Vite & Tailwind CSS v4
├── metadata.json                     # Metadata aplikasi
├── .env.example                      # Contoh variabel lingkungan
└── src/
    ├── main.tsx                      # Bootstrap React root
    ├── index.css                     # Token desain, light/dark theme & styling slider
    ├── App.tsx                       # Orkestrasi state simulasi, tab, tema & layout
    ├── types/
    │   └── audit.ts                  # Definisi tipe data TypeScript (Event, COBIT, KPI)
    ├── lib/
    │   └── simulator.ts              # Mesin simulasi trafik RFC 5737, skor risiko & ekspor CSV
    └── components/
        ├── Header.tsx                # Navigasi atas & bilah kontrol simulasi
        ├── KpiStrip.tsx              # Ringkasan 5 metrik utama keamanan
        ├── SecurityGauge.tsx         # Gauge skor keamanan 0–100
        ├── ChartsPanel.tsx           # Grafik Trafik, Jenis Serangan, Keparahan & Top IP
        ├── ThreatFeedTable.tsx       # Tabel log insiden dengan pencarian & filter
        ├── EventDetailDrawer.tsx     # Panel detail aturan terpicu & blokir/buka blokir IP
        ├── CobitMatrix.tsx           # Tabel pemetaan kontrol COBIT 2019 DSS05
        └── ExecutiveSummary.tsx      # Ringkasan otomatis untuk Manajer Audit TI
```

---

## Catatan Simulasi

Seluruh data trafik pada aplikasi ini adalah **simulasi untuk keperluan pembelajaran dan audit**. Alamat IP eksternal yang digunakan mematuhi rentang dokumentasi standar **RFC 5737** (`192.0.2.0/24`, `198.51.100.0/24`, dan `203.0.113.0/24`) sehingga tidak merujuk ke sistem atau individu nyata.

---

<div align="center">

Dibuat oleh **Andi Muhammad Iqbal**

</div>
