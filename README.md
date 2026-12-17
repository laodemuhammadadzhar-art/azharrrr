# Peta Lokasi Pengamatan — Dasbor Manajer Wilayah

Aplikasi web peta interaktif untuk **Manajer Wilayah** dalam memantau status lokasi pengamatan di seluruh Indonesia, meninjau ringkasan pengamatan serta catatan tindakan lapangan, dan menyaring titik pengamatan berdasarkan status maupun wilayah.

---

## 1. Konsep yang Dipilih

**Konsep: Dasbor Pemantauan Spasial Berbasis Prioritas Risiko untuk Manajer Wilayah**

- **Sasaran Pengguna:** Manajer Wilayah yang bertanggung jawab mengawasi sebaran stasiun/titik pengamatan lintas region (*Wilayah Barat*, *Wilayah Tengah*, *Wilayah Timur*).
- **Pendekatan Antarmuka:** Tampilan belah-layar (*split view*) antara panel kendali manajerial (ringkasan KPI, pencarian, filter status & wilayah, daftar lokasi terurut berdasarkan tingkat keparahan) dan peta interaktif **Leaflet 1.9.4**.
- **Fokus Pengambilan Keputusan:** Setiap lokasi dibedakan secara visual melalui warna dan ikon marker, serta menyediakan *Catatan Tindakan Manajer Wilayah* dan transparansi sumber koordinat langsung di dalam *popup* maupun modal informasi.

---

## 2. Tangkapan Layar

### Tampilan Utama Desktop (Ringkasan Wilayah & Peta Interaktif)
![Tampilan Utama Desktop](desktop-overview.png)

### Detail Popup Lokasi & Fokus Peta
![Popup Detail Lokasi Semarang](desktop-popup-semarang.png)

### Dialog Sumber Koordinat & Panduan Status
![Modal Sumber Data](modal-sumber-data.png)

### Tampilan Responsif Mobile
![Tampilan Mobile](mobile-view.png)

---

## 3. Struktur Proyek

```text
├── index.html                    # Halaman utama aplikasi
├── css/
│   └── styles.css                # Gaya antarmuka responsif & komponen peta
├── js/
│   ├── data/
│   │   └── locations.js          # Data lokasi pengamatan, konfigurasi status, & referensi sumber
│   ├── modules/
│   │   ├── mapManager.js         # Inisialisasi Leaflet, marker, tooltip, popup, & fokus peta
│   │   └── uiManager.js          # Ringkasan KPI, filter, daftar lokasi, & modal sumber
│   └── main.js                   # Orkestrasi status aplikasi dan penghubung antar modul
├── docs/
│   └── screenshots/              # Tangkapan layar aplikasi untuk dokumentasi
└── README.md
```

---

## 4. Cara Menjalankan

Aplikasi ini dibangun menggunakan HTML, CSS, dan JavaScript modular tanpa proses *build* sehingga mudah dijalankan maupun di-*deploy*:

1. **Melalui Server Lokal (Disarankan):**
   ```bash
   python -m http.server 8080
   ```
   Lalu buka `http://localhost:8080` di browser.
2. **Langsung dari Berkas:** Buka `index.html` secara langsung di browser modern.
3. **Menyunting Data Lokasi:** Ubah atau tambahkan entri di dalam array `window.ObservationApp.OBSERVATION_LOCATIONS` pada berkas `js/data/locations.js`.

---

## 5. Ringkasan Satu Halaman (Metodologi, Aturan Risiko & Keterbatasan)

### A. Evaluasi Metode Imputasi Data (RMSE / MAPE)
> **Catatan:** Pada versi aplikasi web saat ini, data metrik pengamatan yang ditampilkan masih menggunakan data simulasi operasional statis (`js/data/locations.js`) dan belum terhubung ke eksperimen imputasi pada dataset deret waktu sensor nyata. Bagian perbandingan metode imputasi (nilai **RMSE** dan **MAPE**) perlu diisi dari hasil eksperimen pada dataset pengamatan yang digunakan.

### B. Aturan Klasifikasi Risiko
Aplikasi mengelompokkan status titik pengamatan menjadi tiga tingkat prioritas (diatur di `STATUS_CONFIG` pada `js/data/locations.js`):

| Tingkat Status | Indikator Visual | Kriteria Operasional | Tindak Lanjut Manajer Wilayah |
| --- | --- | --- | --- |
| **Kritis / Tindak Lanjut** | Merah + animasi denyut (Prioritas 1) | Parameter melampaui ambang batas aman atau terjadi gangguan daya/telemetri signifikan (mis. curah hujan ekstrem disertai putus telemetri atau baterai cadangan kritis). | Eskalasi segera, pengiriman tim teknis/lapangan, dan laporan siaga ke posko daerah. |
| **Perlu Perhatian / Waspada** | Kuning/Oranye (Prioritas 2) | Terdapat anomali pembacaan sensor, penurunan jarak pandang, atau potensi cuaca memburuk yang memerlukan pengawasan intensif. | Penjadwalan kalibrasi/verifikasi dalam 24 jam dan pemantauan berkala antar-unit. |
| **Normal / Aktif** | Hijau (Prioritas 3) | Seluruh parameter berada dalam rentang aman dan telemetri mengirim data secara kontinu. | Pemantauan standar dan pemeliharaan preventif terjadwal. |

### C. Keterbatasan Sistem
1. **Data Operasional Masih Statis:** Ringkasan pengamatan, metrik, dan waktu pembaruan terakhir masih bersumber dari berkas JavaScript lokal (`js/data/locations.js`), belum terhubung ke API/basis data *real-time*.
2. **Ketergantungan Layanan Peta Eksternal:** Lapisan peta dasar (*OpenStreetMap* dan *Esri*) serta library *Leaflet* CDN memerlukan koneksi internet saat halaman dimuat.
3. **Presisi Koordinat Tingkat Stasiun:** Koordinat mengacu pada posisi stasiun pengamatan publik BMKG/direktori klimatologi, bukan koordinat spesifik masing-masing sensor terpisah di dalam kompleks stasiun.

---

## 6. Daftar Sumber & Pustaka

1. **Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)** — *Direktori Stasiun Pengamatan Meteorologi, Klimatologi, dan Geofisika* (`https://www.bmkg.go.id/`). Referensi koordinat dan identitas stasiun (Jakarta, Bandung, Semarang, Yogyakarta, Makassar, Balikpapan, Manado, Pontianak, Medan, Palembang).
2. **Climate4Life** — *Daftar Stasiun Pengamatan Cuaca & Klimatologi Indonesia* (`https://climate4life.info/`). Referensi silang koordinat lintang/bujur derajat desimal dan DMS (Juanda Surabaya, Ngurah Rai Denpasar, Sepinggan Balikpapan, Sam Ratulangi Manado).
3. **Leaflet 1.9.4** — *An open-source JavaScript library for interactive maps* (`https://leafletjs.com/`).
4. **OpenStreetMap Contributors** — *Peta Dasar Standar* (`https://www.openstreetmap.org/copyright`).
5. **Esri ArcGIS World Street Map & World Imagery** — *Lapisan Peta Jalan & Citra Satelit* (`https://server.arcgisonline.com/`).

## 7. Tautan Proyek
- Website (Vercel): [azharrrr.vercel.app](https://azharrrr.vercel.app)
- Kode Sumber (GitHub): https://github.com/laodemuhammadadzhar-art/azharrrr
