# Netflix Global Top 10

> Dashboard visualisasi data penayangan global resmi Netflix Tudum Top 10 dari Juli 2021 hingga Desember 2026 mencakup 11.440 baris global dan 532.660 baris untuk 94 negara.

Demo: https://netflix-dashboard-gray.vercel.app

## Isi Dashboard
- Chart 1: Line Chart tren jam tayang global kuartalan 2021-2026 dan bulanan per tahun menurut format atau bahasa.
- Chart 2: Doughnut Chart bauran empat kategori resmi TV English, TV Non-English, Film English, dan Film Non-English.
- Chart 3: Bar Chart Top 12 judul terpopuler berdasarkan total jam tayang atau jumlah views.
- Chart 4: Scatter Plot daya tahan minggu di Top 10 terhadap total jam tayang serta durasi terhadap views.
- Visualisasi 3D: Interactive 3D Globe berbasis Three.js WebGL dengan tiga mode yaitu Pilar 94 Negara, Gelombang Hit, dan Ekspor lintas negara lengkap dengan busur animasi 3D, poster dengan bendera negara asal, serta popover rincian jangkauan saat hover.
- Fitur interaktif: Filter popover (desktop) dan bottom drawer (mobile) dengan chip filter aktif, tooltip hover, klik area daratan/pulau atau pilar 3D, Cross-Chart Title Spotlight, klik legenda, dan pencarian tabel.
- Animasi: Timeline Playback otomatis 2021-2026, animasi entrance Chart.js, count-up angka KPI, busur 3D dan pulsa cahaya pada globe, serta CSS fade-in.

## Struktur Folder
```text
netflix-dashboard/
├── index.html
├── style.css
├── app.js
├── data/
│   ├── tudum.json
│   └── globe.json
└── README.md
```

## Sumber Data
- Nama dataset: Netflix Tudum Global Top 10 dan Country Top 10 94 negara (4 Jul 2021 s.d. 20 Des 2026)
- URL sumber: https://www.netflix.com/tudum/top10
- File TSV Global: https://www.netflix.com/tudum/top10/data/all-weeks-global.tsv
- File TSV Negara: https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv

## Cara Jalankan di Lokal
Karena data dimuat dari `data/tudum.json` dan `data/globe.json` menggunakan `fetch()`, jalankan melalui server HTTP lokal (misalnya Live Server di VS Code atau Python):

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080` di browser.

## Teknologi
- HTML + CSS + JavaScript
- Chart.js
- Three.js WebGL
- Vercel

## Anggota
- Wildan Daffa Hakim Putra A (231110205)
- Bintang Yudhistira (2311102052)
- Alfin Ilham Berlianto (2311102047)
- Ahmad Titana Pramudya (2311102042)
