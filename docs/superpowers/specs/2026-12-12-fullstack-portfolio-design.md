# Desain: khairul.cv — dari "Go backend" ke full-stack, dengan bukti visual

Tanggal: 2026-12-12
Status: menunggu persetujuan
Repo: `khairulharu/portfolio` (satu `index.html`, tanpa build step, live di https://khairul.cv via Vercel)

## 1. Maksud dan kenapa

khairul.cv adalah halaman bukti kerja: tempat orang melihat apa yang sudah dibangun, lalu menghubungi. Hari ini halaman itu menjual satu hal sempit — "Backend Developer in Go" — dan semua entri kerjanya adalah backend/API.

Padahal kerja terbaru (KostHub, POSCaffe, SOS Alert) adalah produk utuh: backend, database, auth, UI. Yang belum masuk ke halaman justru bagian yang paling meyakinkan. Tujuannya: halaman yang sama, tapi klaimnya jujur jadi **full-stack developer**, dan klaimnya dibuktikan dengan gambar aplikasi yang benar-benar jalan.

## 2. Sasaran

- Reposisi dari "backend Go" ke full-stack (Go di belakang, React/Next di depan), tanpa membuang kekuatan cerita backend.
- KostHub dan POSCaffe tampil sebagai karya unggulan, dengan screenshot asli.
- SOS Alert diperluas jadi cerita backend + frontend.
- Karakter halaman dipertahankan: satu file HTML, tanpa build, tanpa tracking, cepat, gaya editorial (biru/paper, ledger).

## 3. Non-sasaran

- Tidak pindah framework (bukan Next/Astro), tidak ada CMS, tidak ada build step.
- Tidak ada galeri/lightbox, slider, animasi scroll baru.
- Tidak ada section testimoni, pricing, atau blog.
- Tidak ada analytics.

## 4. Anti-sasaran (gagal walau "jalan")

- Halaman terasa seperti template portofolio generik.
- Angka atau metrik yang tidak bisa dibuktikan (jumlah pengguna, omzet, "dipakai 500 kost").
- Link mati. Tombol `Live` hanya boleh ada kalau URL-nya benar-benar membalas 200.
- Screenshot mockup atau data palsu yang menyamar sebagai aplikasi nyata.
- Data asli penyewa/klien ikut terpotret (privasi).

## 5. Pendekatan yang dipertimbangkan

| | Cara | Trade-off | Hasil |
|---|---|---|---|
| A | Ledger teks, tambah link `Live` + `Repo` | Cepat, konsisten, tapi klaim full-stack tanpa gambar sulit dipercaya | ditolak |
| B | 3 kartu screenshot untuk karya unggulan, sisanya tetap ledger | Bukti visual kuat, tetap ringan kalau gambarnya cuma 3 | **dipilih** |
| C | Grid galeri semua proyek dengan screenshot | Berat, narasi pecah, effort screenshot semua proyek besar | ditolak |

Alasan B: cukup tiga gambar untuk mengubah kesan halaman, sementara sisa ledger menjaga gaya editorial dan bobot halaman.

## 6. Desain

### 6.1 Hero

- Eyebrow: `Full-stack developer — Go backend, React frontend — Bali, Indonesia`
- `h1`: tetap pendek dan konkret, contoh: `Products built end to end: Go behind, React in front.`
- Lede: dua paragraf seperti sekarang, tapi menyebut kerja dari data model sampai layar.
- Strip `.routes` (tiga baris `code` + keterangan) diganti jangkar ke karya baru, mis. `scope per kost` → KostHub, `prisma migrate deploy` → POSCaffe, `GEOSEARCH radius 1 km` → sos-allert.

### 6.2 Selected work

Urutan terbaru dulu, 5 entri:

1. **KostHub** — kartu + screenshot; **tanpa link repo** (repo private, dan tidak akan diubah), hanya catatan "Private repo, walkthrough on request"
2. **POSCaffe** — kartu + screenshot, `Live` → https://pos.allert.my.id/; repo private, jadi tanpa `View repo`
3. **SOS Alert** — kartu + screenshot ponsel, `Live` → https://sos.allert.my.id/ + `View repo` (sos-allert-be, public)
4. **Sales & inventory, CV Bersyukur Nalar Luas** — ledger, `Client work, no public repo`
5. **E-Wallet API** atau **Stockflow test** — ledger, satu saja (pilih yang ceritanya paling beda dari empat di atas; default E-Wallet karena beda domain)

Stockflow test dan Shipping provider keluar dari daftar utama; keduanya tetap terjangkau lewat tautan "More on GitHub" di kaki ledger.

**Bentuk kartu (desktop):**

```
┌────────────────────────┐  2026 · Go, React 19, PostgreSQL, Inertia
│                        │  KostHub
│   screenshot 16:10     │  Multi-tenant kost management: owner → kost →
│   (border 1px --line)  │  kamar → penyewa → tagihan.
│                        │  • Setiap query dibatasi per kost lewat satu paket
└────────────────────────┘    scope; data kost lain → 404.
                              • Target & tunggakan dihitung dari penyewa
                                aktif, bukan status tagihan manual.
                              Private repo, walkthrough on request
```

Kartu POSCaffe sama, baris tautannya `[Live]` + `Private repo, walkthrough on request`. Kartu SOS Alert: `[Live] [View repo]`.

- Grid: `minmax(0, 5fr) minmax(0, 7fr)` dengan gap 32px; di bawah 860px menumpuk, gambar di atas.
- Gambar desktop (KostHub, POSCaffe): `aspect-ratio: 16/10`, `object-fit: cover`, border 1px `var(--line)`, latar `var(--pale)`, `loading="lazy"`, plus `width`/`height` agar tidak ada layout shift.
- Gambar ponsel (SOS Alert): frame portrait `aspect-ratio: 9/19.5`, `object-fit: contain` di atas latar `--pale` dengan border yang sama, tinggi maksimum sama dengan kartu tetangganya (± sama tinggi dengan gambar 16:10 pada kolom yang sama). Tidak di-crop.
- Teks tetap memakai tipografi entri yang ada (`.entry h3`, `.entry-meta`, `.entry ul`), jadi tidak ada gaya baru yang menabrak.
- Baris tautan: `.entry-link` untuk `Live` dan `View repo`; `Live` didahulukan karena itu yang dilihat orang. Repo private memakai `.no-link` dengan kalimat "Private repo, walkthrough on request" — bukan tautan mati.
- Kartu tetap `<article>` di dalam `.ledger`; ledger berisi campuran kartu dan entri teks, dipisah border atas seperti sekarang.

### 6.3 Aset gambar

- Lokasi: `assets/` (baru), nama `kosthub.webp`, `poscaffe.webp`, `sos-alert.webp`.
- Desktop (KostHub, POSCaffe): capture 1440×900 @ deviceScaleFactor 2, di-downscale ke 1200×750, WebP kualitas ~80, target ≤ 120 KB per file.
- Ponsel (SOS Alert): sumber yang sudah ada di `/data/workspace/sos-alert-screens/` (780×1688 @2x). Dipotong bagian atas/bawahnya seperlunya lalu di-encode WebP, target ≤ 100 KB. Kalau perlu capture baru, ambil viewport 390×844 DSF 2 dari `sos.allert.my.id`.
- Alt text deskriptif, menyebut layar dan isinya (bukan "screenshot aplikasi").
- Sumber: aplikasi yang benar-benar jalan (live atau lokal), bukan mockup, bukan Figma.

### 6.4 How I work

Tiga kebiasaan dipertahankan (kuat dan spesifik), tapi jangkar contohnya diganti supaya menunjuk karya baru:

- **Start from the data model** → KostHub: hirarki owner → kost → kamar → penyewa, dan satu paket `scope` sebagai satu-satunya pintu query.
- **Test the hard part first** → SOS Alert: jarak, expiry, filter.
- **Keep the surface small** → POSCaffe: peran barista/manajer dan shift sebagai batas yang sempit.

### 6.5 Stack

Bahasa: Go, TypeScript, JavaScript, Dart. Framework: Next.js, React, Inertia, Svelte, Fiber, Flutter. Data: PostgreSQL, Redis, Supabase, Prisma, MySQL, Tarantool, ClickHouse. Tools: Git, Docker, Bun, RabbitMQ.

Aturan yang sudah ada di halaman ini dipertahankan: tidak mencantumkan alat yang belum pernah dipakai.

### 6.6 Kontak & footer

- Heading: `Building a product end to end, or hiring full-stack? Start with the work, then write to me.`
- Isi kontak, footer, dan kalimat lisensi tidak berubah.

### 6.7 "Latest on GitHub"

Section ini tetap ada (fetch 5 repo public terbaru tiap load), tapi daftarnya menyaring repo yang sudah tampil di kartu di atas — sekarang `sos-allert-fe` dan `sos-allert-be` tidak lagi muncul dua kali. Filter berupa daftar nama repo di skrip yang sudah ada (beberapa baris), bukan penghapusan section. `kosthub` dan `poscaffe` private, jadi memang tidak akan pernah muncul di sini.

## 7. Kebijakan tautan (penting)

Status per 2026-12-12 dari sandbox:

- `https://khairul.cv` → 200 (Vercel).
- `https://pos.allert.my.id/` → 200 (POSCaffe live; HTML `<title>Cafe POS</title>`).
- `https://sos.allert.my.id/` → 200 (SOS Alert frontend, SPA Vite).
- `https://portfolio-psi-smoky-19.vercel.app` (homepage di GitHub) → 404.
- `https://poscafeblessgym.vercel.app` → 404 (URL lama di README POSCaffe; diganti `pos.allert.my.id`).

Aturan: tombol `Live` hanya dipasang untuk URL yang diverifikasi 200 saat implementasi. KostHub tidak punya URL live — deployment-nya sengaja dimatikan — jadi kartunya tanpa tombol `Live`.

**Visibilitas repo (diputuskan pemilik):** `kosthub` dan `poscaffe` tetap **private**, tidak ada perubahan visibilitas sebagai bagian dari pekerjaan ini. Konsekuensinya kedua kartu itu memakai `.no-link` "Private repo, walkthrough on request" dan tidak punya `View repo`. Repo yang public (`sos-allert-be`, `sos-allert-fe`, `sos-allert-be-rs`) tetap seperti sekarang.

Field `homepage` repo GitHub portfolio diarahkan ke `https://khairul.cv`; `homepage` repo POSCaffe diganti ke `https://pos.allert.my.id` (yang lama, `poscafeblessgym.vercel.app`, sudah 404).

Catatan: `https://allert.my.id` juga menyajikan halaman portfolio "Khairul Aswad". Dua halaman portfolio hidup berdampingan — khairul.cv tetap yang kanonik, dan `allert.my.id` tidak ditautkan dari halaman ini sampai pemilik memutuskan mana yang dipertahankan.


## 8. Cara screenshot dibuat

- **POSCaffe**: ambil dari demo live `pos.allert.my.id` (paling meyakinkan karena itu yang diklik pengunjung). Kalau isinya data kafe asli, ulangi di lokal: `docker` `pos-db` sudah jalan, `bun run dev` + `bun run db:seed`, login sebagai manajer.
- **KostHub**: `go run .` dengan `DATABASE_URL` yang ada di `.env`, login, potret dashboard (pendapatan 6 bulan, okupansi, daftar belum bayar).
- **SOS Alert**: pakai ulang tiga capture yang sudah ada (`sos-alert-home-map.png`, `sos-alert-countdown.png`, `sos-alert-active-ai-triage.png`); pilih satu yang paling jelas — default `sos-alert-home-map` karena memperlihatkan radius 1 km dan tombol SOS. Kalau perlu state baru, potret `sos.allert.my.id` dengan viewport ponsel, bukan desktop.
- Alat: Playwright, DSF 2, `DISPLAY=:1` (headed, kelihatan di tab Computer). Desktop 1440×900 untuk KostHub/POSCaffe, 390×844 untuk SOS.

**Privasi:** kalau data di database adalah data asli, screenshot memakai data seed/demo buatan sendiri, atau nama disamarkan sebelum dipotret. Tidak ada nama penyewa, nomor telepon, atau nominal asli yang ikut terbit.

## 9. Risiko

- **Waktu di screenshot** bisa membengkak kalau salah satu aplikasi tidak mau jalan. Sekarang tinggal KostHub yang berisiko (Laravel Go beta + Go 1.27 + DB Supabase); POSCaffe dan SOS Alert diambil dari situs live. Kalau KostHub gagal build dalam ~30 menit, entri itu turun jadi ledger tanpa gambar — halaman tetap rilis.
- **Bobot halaman**: tiga gambar bisa mendorong ke >500 KB. Mitigasi: WebP, `loading="lazy"`, target ukuran di §6.3.

## 10. Rilis

- Satu commit untuk struktur + copy (termasuk dokumen desain ini), satu commit untuk aset (biar diff gampang dibaca).
- Push ke `main` → Vercel production (khairul.cv). Verifikasi hasil live: halaman 200, tiga gambar termuat, tidak ada link mati, dan setiap URL `Live`/`View repo` di halaman membalas 200.
- Update deskripsi repo GitHub portfolio: dari "backend developer in Go" ke full-stack, dan `homepage` ke `https://khairul.cv`.
- Tidak ada perubahan visibilitas repo, tidak ada redeploy KostHub, tidak ada perubahan pada `allert.my.id`.

## 11. Yang diserahkan ke builder

- Kalimat persis untuk hero, tiap entri, dan heading kontak (isi dan nadanya sudah ditentukan di §6; kata-katanya disusun saat implementasi).
- Angka dan detail teknis tiap entri diambil dari README repo masing-masing, bukan dikarang.
- Urutan kerja dan cara capture gambar.
