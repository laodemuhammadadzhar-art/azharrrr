/**
 * Modul Data Lokasi Pengamatan & Referensi Sumber
 * ---------------------------------------------------------------------------
 * File ini dirancang agar mudah diedit atau diperluas oleh pengelola data.
 * Cukup tambahkan atau ubah objek di dalam array `OBSERVATION_LOCATIONS`.
 *
 * Nilai status yang didukung:
 * - "normal"  : Normal / Aktif
 * - "waspada" : Perlu Perhatian / Waspada
 * - "kritis"  : Kritis / Tindak Lanjut
 */

window.ObservationApp = window.ObservationApp || {};

window.ObservationApp.STATUS_CONFIG = {
  normal: {
    key: 'normal',
    label: 'Normal / Aktif',
    shortLabel: 'Normal',
    priority: 3,
    color: '#10b981',
    bgLight: '#ecfdf5',
    borderLight: '#a7f3d0',
    textDark: '#065f46',
    description: 'Seluruh parameter berada dalam ambang batas aman dan perangkat pengamatan beroperasi optimal.'
  },
  waspada: {
    key: 'waspada',
    label: 'Perlu Perhatian / Waspada',
    shortLabel: 'Waspada',
    priority: 2,
    color: '#f59e0b',
    bgLight: '#fffbeb',
    borderLight: '#fde68a',
    textDark: '#92400e',
    description: 'Terdeteksi anomali parameter atau penurunan kinerja sensor. Diperlukan pemantauan berkala dan penjadwalan verifikasi.'
  },
  kritis: {
    key: 'kritis',
    label: 'Kritis / Tindak Lanjut',
    shortLabel: 'Kritis',
    priority: 1,
    color: '#ef4444',
    bgLight: '#fef2f2',
    borderLight: '#fecaca',
    textDark: '#991b1b',
    description: 'Kondisi melebihi ambang batas atau gangguan operasional signifikan. Memerlukan eskalasi dan tindakan cepat Manajer Wilayah.'
  }
};

window.ObservationApp.DATA_SOURCES = {
  title: 'Metodologi & Referensi Sumber Koordinat',
  summary:
    'Titik koordinat lokasi pengamatan pada aplikasi ini mengacu pada data stasiun pengamatan meteorologi, klimatologi, dan geofisika resmi di Indonesia (BMKG) serta direktori referensi klimatologi terverifikasi. Data status pengamatan dan catatan tindakan merupakan data simulasi operasional yang disusun realistis untuk kebutuhan pemantauan Manajer Wilayah.',
  references: [
    {
      name: 'Direktori Stasiun BMKG (bmkg.go.id)',
      detail: 'Referensi utama nama stasiun, wilayah administrasi, dan koordinat geografis stasiun pengamatan (Jakarta, Bandung, Semarang, Yogyakarta, Makassar, Balikpapan, Manado, Pontianak).'
    },
    {
      name: 'Basis Data Stasiun Climate4Life (climate4life.info)',
      detail: 'Referensi silang koordinat lintang/bujur (derajat desimal & DMS) untuk Stasiun Juanda Surabaya, Ngurah Rai Denpasar, Sepinggan Balikpapan, dan Sam Ratulangi Manado.'
    },
    {
      name: 'Peta Dasar Terbuka (OpenStreetMap & Esri)',
      detail: 'Lapisan peta dasar interaktif disajikan melalui Leaflet 1.9.4 dengan kontribusi peta oleh OpenStreetMap contributors, Esri World Street Map, dan Esri World Imagery.'
    }
  ],
  editGuide:
    'Untuk memperbarui atau menambah titik lokasi, edit array OBSERVATION_LOCATIONS pada file js/data/locations.js.'
};

window.ObservationApp.OBSERVATION_LOCATIONS = [
  {
    id: 'obs-semarang',
    code: 'OBS-JTG-01',
    name: 'Stasiun Pengamatan Ahmad Yani Semarang',
    region: 'Wilayah Tengah',
    province: 'Jawa Tengah',
    lat: -6.9783,
    lng: 110.3770,
    dms: '06°58\'42" LS, 110°22\'37" BT',
    status: 'kritis',
    summary:
      'Kenaikan muka air rob pesisir disertai curah hujan intensitas tinggi (68 mm/3 jam). Sensor anemometer mencatat hembusan angin 28 knot dan transmisi telemetri sempat terputus 12 menit.',
    lastUpdated: '2026-12-17T13:15:00+08:00',
    actionNote:
      'Segera instruksikan tim lapangan memeriksa panel daya cadangan dan validasi kalibrasi sensor ketinggian air, lalu kirim laporan siaga ke posko daerah.',
    metrics: [
      { label: 'Curah Hujan', value: '68 mm' },
      { label: 'Kecepatan Angin', value: '28 kt' },
      { label: 'Telemetri', value: 'Intermiten' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) & Maptons — Stasiun Meteorologi Jenderal Ahmad Yani Semarang'
  },
  {
    id: 'obs-medan',
    code: 'OBS-SUM-01',
    name: 'Balai Pengamatan Wilayah I Medan',
    region: 'Wilayah Barat',
    province: 'Sumatera Utara',
    lat: 3.5397,
    lng: 98.6200,
    dms: '03°32\'23" LU, 98°37\'15" BT',
    status: 'kritis',
    summary:
      'Deteksi gangguan catu daya utama akibat lonjakan tegangan pasca badai petir lokal. Baterai cadangan berada di kapasitas 22% dan perekam data otomatis beralih ke mode hemat.',
    lastUpdated: '2026-12-17T12:50:00+08:00',
    actionNote:
      'Setujui pengiriman teknisi kelistrikan wilayah barat hari ini sebelum kapasitas baterai habis dan lakukan verifikasi ulang sinkronisasi server regional.',
    metrics: [
      { label: 'Baterai Cadangan', value: '22%' },
      { label: 'Suhu Udara', value: '26,4 °C' },
      { label: 'Status Daya', value: 'Darurat' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) — Balai Besar MKG Wilayah I Medan'
  },
  {
    id: 'obs-jakarta',
    code: 'OBS-DKI-01',
    name: 'Stasiun Pengamatan Halim Perdanakusuma Jakarta',
    region: 'Wilayah Barat',
    province: 'DKI Jakarta',
    lat: -6.2704,
    lng: 106.8903,
    dms: '06°16\'13" LS, 106°53\'25" BT',
    status: 'waspada',
    summary:
      'Terpantau peningkatan tutupan awan konvektif signifikan sejak pukul 11.30 WIB dengan potensi hujan lebat disertai kilat pada sore hari. Seluruh sensor utama berfungsi baik.',
    lastUpdated: '2026-12-17T13:20:00+08:00',
    actionNote:
      'Jadwalkan pemantauan interval 30 menit untuk sektor Jabodetabek dan siapkan pembaruan informasi peringatan dini bagi koordinator unit terkait.',
    metrics: [
      { label: 'Suhu Udara', value: '31,2 °C' },
      { label: 'Kelembapan', value: '84%' },
      { label: 'Tekanan', value: '1008 hPa' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) — Stasiun Meteorologi Halim Perdanakusuma'
  },
  {
    id: 'obs-surabaya',
    code: 'OBS-JTM-01',
    name: 'Stasiun Pengamatan Juanda Surabaya',
    region: 'Wilayah Tengah',
    province: 'Jawa Timur',
    lat: -7.3846,
    lng: 112.7833,
    dms: '07°23\'05" LS, 112°47\'00" BT',
    status: 'waspada',
    summary:
      'Anomali selisih pembacaan 1,8 °C antara termometer digital primer dan sensor cadangan pada sangkar pengamatan timur. Data tetap terkirim lancar ke pusat.',
    lastUpdated: '2026-12-17T12:40:00+08:00',
    actionNote:
      'Alokasikan tim kalibrasi Jawa Timur dalam 24 jam ke depan untuk pengecekan sensor suhu cadangan dan pembersihan ventilasi sangkar meteorologi.',
    metrics: [
      { label: 'Suhu Primer', value: '32,5 °C' },
      { label: 'Deviasi Sensor', value: '+1,8 °C' },
      { label: 'Telemetri', value: 'Stabil' }
    ],
    coordinateSource: 'Climate4Life / BMKG (climate4life.info) — Stasiun Meteorologi Juanda Sidoarjo/Surabaya'
  },
  {
    id: 'obs-balikpapan',
    code: 'OBS-KLT-01',
    name: 'Stasiun Pengamatan Sepinggan Balikpapan',
    region: 'Wilayah Tengah',
    province: 'Kalimantan Timur',
    lat: -1.2600,
    lng: 116.9000,
    dms: '01°15\'36" LS, 116°54\'00" BT',
    status: 'waspada',
    summary:
      'Jarak pandang mendatar (visibility) menurun menjadi 3,5 km akibat kabut basah dan hujan ringan terus-menerus sejak pagi. Aktivitas pengamatan sinoptik berjalan intensif.',
    lastUpdated: '2026-12-17T13:05:00+08:00',
    actionNote:
      'Pantau perkembangan jarak pandang tiap jam dan koordinasikan ringkasan kondisi cuaca aktual kepada pihak operasional pelabuhan dan bandara setempat.',
    metrics: [
      { label: 'Jarak Pandang', value: '3,5 km' },
      { label: 'Kelembapan', value: '91%' },
      { label: 'Telemetri', value: 'Stabil' }
    ],
    coordinateSource: 'BMKG (bmkg.go.id) & Climate4Life — Stasiun Meteorologi SAMS Sepinggan Balikpapan'
  },
  {
    id: 'obs-bandung',
    code: 'OBS-JBR-01',
    name: 'Stasiun Geofisika & Pengamatan Bandung',
    region: 'Wilayah Barat',
    province: 'Jawa Barat',
    lat: -6.8835,
    lng: 107.5973,
    dms: '06°53\'01" LS, 107°35\'50" BT',
    status: 'normal',
    summary:
      'Kondisi cuaca berawan tipis dengan suhu sejuk dan angin lemah. Seluruh instrumen geofisika serta penakar hujan otomatis mencatat data secara kontinu tanpa galat.',
    lastUpdated: '2026-12-17T13:10:00+08:00',
    actionNote:
      'Tidak ada tindakan darurat diperlukan. Pertahankan jadwal inspeksi rutin mingguan pada hari Jumat.',
    metrics: [
      { label: 'Suhu Udara', value: '24,8 °C' },
      { label: 'Kelembapan', value: '76%' },
      { label: 'Telemetri', value: 'Normal 100%' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) — Stasiun Geofisika Bandung'
  },
  {
    id: 'obs-yogyakarta',
    code: 'OBS-DIY-01',
    name: 'Stasiun Pengamatan YIA Yogyakarta',
    region: 'Wilayah Tengah',
    province: 'DI Yogyakarta',
    lat: -7.9043,
    lng: 110.0670,
    dms: '07°54\'16" LS, 110°04\'01" BT',
    status: 'normal',
    summary:
      'Cuaca cerah berawan, angin permukaan bertiup stabil dari arah selatan dengan kecepatan 11 knot. Pengamatan kualitas udara dan radiasi matahari dalam batas normal.',
    lastUpdated: '2026-12-17T13:00:00+08:00',
    actionNote:
      'Operasional berjalan normal. Lanjutkan pengarsipan log harian untuk evaluasi bulanan wilayah DIY-Jawa Tengah selatan.',
    metrics: [
      { label: 'Suhu Udara', value: '29,4 °C' },
      { label: 'Kecepatan Angin', value: '11 kt' },
      { label: 'Telemetri', value: 'Normal 100%' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) — Stasiun Meteorologi Yogyakarta (Kulon Progo)'
  },
  {
    id: 'obs-denpasar',
    code: 'OBS-BAL-01',
    name: 'Stasiun Pengamatan Ngurah Rai Denpasar',
    region: 'Wilayah Tengah',
    province: 'Bali',
    lat: -8.7500,
    lng: 115.1700,
    dms: '08°45\'00" LS, 115°10\'12" BT',
    status: 'normal',
    summary:
      'Kondisi cuaca pesisir cerah berawan dengan jarak pandang optimal (>10 km) dan tekanan udara stabil. Sensor maritim dan sinoptik terkalibrasi baik.',
    lastUpdated: '2026-12-17T13:18:00+08:00',
    actionNote:
      'Tidak diperlukan intervensi tambahan. Pastikan laporan ringkas harian wilayah Bali-Nusa Tenggara terunggah sebelum pukul 17.00 WITA.',
    metrics: [
      { label: 'Jarak Pandang', value: '>10 km' },
      { label: 'Suhu Udara', value: '30,6 °C' },
      { label: 'Telemetri', value: 'Normal 100%' }
    ],
    coordinateSource: 'Climate4Life / BMKG (climate4life.info) — Stasiun Meteorologi I Gusti Ngurah Rai Denpasar'
  },
  {
    id: 'obs-palembang',
    code: 'OBS-SMS-01',
    name: 'Stasiun Pengamatan SMB II Palembang',
    region: 'Wilayah Barat',
    province: 'Sumatera Selatan',
    lat: -2.8946,
    lng: 104.7000,
    dms: '02°53\'41" LS, 104°42\'00" BT',
    status: 'normal',
    summary:
      'Pengamatan parameter kualitas udara (PM2.5) dan cuaca permukaan menunjukkan kondisi baik dan terkendali. Tidak terdapat indikasi titik panas di radius pemantauan.',
    lastUpdated: '2026-12-17T12:30:00+08:00',
    actionNote:
      'Kondisi aman. Lanjutkan pemantauan standar dan pemeliharaan preventif filter udara terjadwal.',
    metrics: [
      { label: 'PM2.5', value: '18 µg/m³' },
      { label: 'Suhu Udara', value: '31,0 °C' },
      { label: 'Telemetri', value: 'Normal 100%' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) — Stasiun Meteorologi Sultan Mahmud Badaruddin II Palembang'
  },
  {
    id: 'obs-pontianak',
    code: 'OBS-KLB-01',
    name: 'Stasiun Pengamatan Supadio Pontianak',
    region: 'Wilayah Barat',
    province: 'Kalimantan Barat',
    lat: -0.1417,
    lng: 109.4029,
    dms: '00°08\'30" LS, 109°24\'10" BT',
    status: 'normal',
    summary:
      'Cuaca berawan dengan kelembapan udara moderat di sekitar garis khatulistiwa. Seluruh perangkat AWS (Automatic Weather Station) mengirim paket data tepat waktu.',
    lastUpdated: '2026-12-17T12:55:00+08:00',
    actionNote:
      'Status kondusif. Manajer Wilayah dapat meninjau ringkasan tren mingguan pada rapat koordinasi berikutnya.',
    metrics: [
      { label: 'Suhu Udara', value: '29,8 °C' },
      { label: 'Kelembapan', value: '82%' },
      { label: 'Telemetri', value: 'Normal 100%' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) — Stasiun Meteorologi Supadio Kubu Raya/Pontianak'
  },
  {
    id: 'obs-makassar',
    code: 'OBS-SLS-01',
    name: 'Stasiun Pengamatan Sultan Hasanuddin Makassar',
    region: 'Wilayah Timur',
    province: 'Sulawesi Selatan',
    lat: -5.0700,
    lng: 119.5500,
    dms: '05°04\'12" LS, 119°33\'00" BT',
    status: 'waspada',
    summary:
      'Kecepatan angin barat meningkat hingga 22 knot disertai hujan ringan berkala. Perangkat radar cuaca utama beroperasi baik dengan sedikit gangguan redaman hujan.',
    lastUpdated: '2026-12-17T13:22:00+08:00',
    actionNote:
      'Koordinasikan pembaruan buletin cuaca maritim Selat Makassar dengan kepala stasiun dan pantau tren peningkatan kecepatan angin hingga malam hari.',
    metrics: [
      { label: 'Kecepatan Angin', value: '22 kt' },
      { label: 'Curah Hujan', value: '14 mm' },
      { label: 'Radar Cuaca', value: 'Aktif' }
    ],
    coordinateSource: 'Direktori Stasiun BMKG (bmkg.go.id) — Stasiun Meteorologi Sultan Hasanuddin Makassar'
  },
  {
    id: 'obs-manado',
    code: 'OBS-SLU-01',
    name: 'Stasiun Pengamatan Sam Ratulangi Manado',
    region: 'Wilayah Timur',
    province: 'Sulawesi Utara',
    lat: 1.5458,
    lng: 124.9234,
    dms: '01°32\'45" LU, 124°55\'24" BT',
    status: 'normal',
    summary:
      'Pengamatan atmosfer atas (radiosonde) dan permukaan berjalan lancar. Tekanan udara, suhu, dan curah hujan berada pada rentang klimatologis normal.',
    lastUpdated: '2026-12-17T13:08:00+08:00',
    actionNote:
      'Tidak ada kendala operasional. Pertahankan kesiapan logistik balon radiosonde untuk periode pengamatan pekan depan.',
    metrics: [
      { label: 'Suhu Udara', value: '28,9 °C' },
      { label: 'Kelembapan', value: '79%' },
      { label: 'Telemetri', value: 'Normal 100%' }
    ],
    coordinateSource: 'BMKG (bmkg.go.id) & Climate4Life — Stasiun Meteorologi Sam Ratulangi Manado'
  }
];
