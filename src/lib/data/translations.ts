
export type ListItem = string | { label: string; text: string };

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'ul'; items: ListItem[] };

export interface ProjectTranslation {
  title?: string;
  tagline: string;
  problem: string;
  metric?: string;
  body: Block[];
}

export const projects: Record<string, ProjectTranslation> = {
  sistor: {
    title: 'SISTOR',
    tagline: 'Manajemen inventaris multi-gudang dengan biaya FIFO dan pelacakan pergerakan stok.',
    problem: 'Biaya FIFO di beberapa gudang membuat satu saldo stok menyembunyikan banyak lapisan biaya; 2 penerimaan dengan harga berbeda mengubah nilai setiap pengeluaran.',
    metric: '1 aturan biaya untuk semua gudang',
    body: [
      { kind: 'p', text: 'SISTOR menyimpan stok dan biayanya dalam satu tempat. Sistem mencatat apa yang masuk dan keluar dari setiap gudang, lalu menilai sisanya dengan FIFO: unit tertua dikonsumsi lebih dulu, sehingga saldo adalah tumpukan lapisan biaya, bukan satu harga. Hal ini penting ketika barang yang sama dibeli dua kali dengan harga berbeda — pengeluaran harus membawa biaya lama, atau nilai stok akan menyimpang dari yang benar-benar dibayar.' },
      { kind: 'p', text: 'Sistem ini dibuat untuk orang yang menutup pembukuan, bukan hanya untuk orang yang memindahkan barang. MySQL menyimpan penerimaan, pengeluaran, dan lapisan biaya, dengan aturan costing ditegakkan di database sehingga klien kedua tidak dapat menulis saldo yang mengabaikan FIFO. Laravel melayani pergerakan, sementara Docker dan nginx menjaga seluruh sistem tetap di satu server — kendala yang sama dengan semua proyek di situs ini.' },
      { kind: 'p', text: 'Daftar stok adalah layar utama: tabel baris dengan jumlah dan nilai, serta satu baris yang dibuka ke lapisan FIFO di balik nilainya. Saat suatu barang tidak memiliki stok, kontrol lapisannya dinonaktifkan, bukan ditampilkan kosong, karena tidak ada lagi yang perlu dihitung.' },
    ],
  },
  simpeg: {
    title: 'SIMPEG',
    tagline: 'Data kepegawaian dan pelacakan karier untuk organisasi yang mengelola sendiri tenaga kerjanya.',
    problem: 'Data pegawai, kenaikan berkala, dan promosi jabatan dulu ditangani sebagai daftar terpisah; satu sistem harus menyatukannya dan menampilkan langkah berikutnya dalam setiap karier.',
    metric: '1 aturan, 2 siklus promosi',
    body: [
      { kind: 'p', text: 'SIMPEG adalah sistem data kepegawaian. Profil, jabatan, golongan, dan riwayat masa kerja setiap pegawai disimpan di satu tempat, sehingga tim HR tidak perlu menyatukan beberapa spreadsheet untuk menjawab pertanyaan sederhana tentang karier seseorang.' },
      { kind: 'p', text: 'Tugas utamanya adalah memantau perkembangan karier. Kenaikan berkala dan promosi jabatan mengikuti siklus tetap, dan keduanya bergantung pada masa kerja. Sistem menyimpan aturan-aturan itu di satu tempat dan menampilkan kapan pegawai berikutnya memenuhi syarat, sehingga tanggal kelayakan berasal dari datanya sendiri, bukan dari hitungan manual. Pembaruan data rutin, seperti pegawai yang memperbarui dokumen, sengaja dipisahkan dari syarat kenaikan atau promosi agar keduanya tidak tertukar.' },
      { kind: 'p', text: 'PostgreSQL menyimpan data dan menegakkan aturan saat penulisan. Laravel melayani API, React merender layar data pegawai dan karier, dan nginx menjadi depan satu server. Versi saat ini adalah prototipe yang sudah berjalan: antarmuka dan layar pembacaan data sudah ada, sementara aturan bisnis yang tersisa terus dilengkapi.' },
    ],
  },
  'order-qr-cafe': {
    title: 'Order QR Cafe',
    tagline: 'Platform pemesanan multi-tenant untuk mengelola banyak kafe dalam satu sistem.',
    problem: 'Beberapa kafe memerlukan menu, meja, dan pesanan sendiri, tetapi 1 deployment bersama harus menjaga data tenant tetap terpisah tanpa basis data per kafe.',
    metric: '1 basis data untuk setiap kafe',
    body: [
      { kind: 'p', text: 'Order QR Cafe memungkinkan pelanggan memindai kode di meja, memilih dari menu kafe tersebut, dan mengirim pesanan langsung ke kasir. Beberapa kafe berjalan dalam satu deployment, sehingga menu, meja, dan pesanan semuanya membawa penanda tenant: permintaan dari satu kafe tidak dapat membaca data kafe lain. PostgreSQL menyimpan kunci tenant, dan pemisahan ditegakkan pada jalur kueri, bukan diserahkan kepada masing-masing layar.' },
      { kind: 'p', text: 'Alur pemesanan sengaja dibatasi. Satu pesanan berisi 1 sampai 12 gelas, dan total ditampilkan sebelum apa pun dikirim. Pengiriman pertama dapat gagal — kasir tidak memberi tanggapan — dan formulir mengatakannya, menyimpan pesanan, serta menawarkan pengiriman ulang. Tidak ada yang ditagih pada percobaan yang gagal. Alur yang hanya menampilkan jalur sukses akan menyembunyikan bagian yang justru harus dihadapi kafe.' },
      { kind: 'p', text: 'Laravel melayani API pesanan, React merender layar menu dan pemesanan, dan nginx menjadi depan server tunggal. Satu deployment dan satu basis data menjaga biaya tetap terjangkau bagi kafe kecil; pemisahan tenant yang membuat berbagi itu aman.' },
    ],
  },
  binexa: {
    title: 'Binexa',
    tagline: 'Telemetri perangkat pemilah sampah dan dashboard pemantauannya.',
    problem: 'Data isi tong dan peristiwa pemilahan harus dikirim dari perangkat ESP32 ke dashboard; 1 pesan MQTT yang hilang dapat membuat pembacaan jadi usang tanpa ada yang melihat.',
    metric: '4 tahap, dari sensor ke dashboard',
    body: [
      { kind: 'p', text: 'Binexa membaca perangkat pemilah sampah dan menampilkan hasilnya di dashboard. Setiap tong melaporkan kondisinya dari ESP32 melalui MQTT; konsumen Python menulis telemetri ke PostgreSQL; dashboard membaca kondisi terakhir per tong. Empat tahap, satu jalur — tidak ada sumber kedua untuk apa yang ditampilkan.' },
      { kind: 'p', text: 'Bagian yang menarik adalah arti sebuah pembacaan ketika koneksi tidak sempurna. Tong yang belum melapor ditampilkan sebagai usang, bukan kosong: dashboard harus menyampaikan kapan terakhir kali sebuah stasiun berbicara, karena sensor yang diam tidak sama dengan tong yang kosong. Peristiwa pemilahan disimpan terpisah, sehingga dashboard dapat menunjukkan apa yang ditempatkan di mana tanpa mengubah pembacaan terakhir menjadi riwayat yang tidak didukungnya.' },
      { kind: 'p', text: 'Rantainya sengaja kecil — ESP32, MQTT, Python, PostgreSQL — dan berjalan di satu server tanpa tim operasional. Ini kendala yang sama dengan pekerjaan lain di situs ini: satu tempat untuk deploy, satu tempat untuk melihat ketika sesuatu berhenti melapor.' },
    ],
  },
  emodulmelayu: {
    title: 'Emodulmelayu',
    tagline: 'Platform pembelajaran modular berbahasa Melayu dengan modul dan kuis.',
    problem: 'Pembelajar berbahasa Melayu memiliki 4 format konten yang tersebar di berbagai alat, tanpa satu tempat untuk mengikuti modul dan melihat apa yang sudah diselesaikan.',
    metric: '3 peran, 4 format konten',
    body: [
      { kind: 'p', text: 'Platform pembelajaran berbasis web yang dibangun khusus di sekitar bahasa Melayu sebagai bahasa utama untuk konten maupun antarmuka, ditujukan bagi pembelajar dan pembuat konten berbahasa Melayu.' },
      { kind: 'h3', text: 'Fitur utama' },
      { kind: 'ul', items: [
        { label: 'Manajemen Konten Modular', text: 'Memungkinkan pembuatan dan penerbitan bahan ajar dalam struktur modular, mendukung format teks, gambar, audio, dan video.' },
        { label: 'Frontend Responsif', text: 'Antarmuka pengguna yang adaptif dan cepat, dibangun dengan Laravel Blade Templates dan JavaScript.' },
        { label: 'Autentikasi & Kontrol Akses Berbasis Peran (RBAC)', text: 'Sistem keamanan dengan tiga peran utama: Pembelajar, Penulis (pembuat konten), dan Administrator.' },
        { label: 'Pelacakan Progres & Evaluasi', text: 'Alat untuk memantau progres pembelajar dalam modul, beserta kuis dan penilaian dasar.' },
      ] },
    ],
  },
  'vocational-graduation': {
    title: 'Pengumuman Kelulusan',
    tagline: 'Pengumuman kelulusan sekolah, pencarian siswa berdasarkan NIS, dan pengelolaan jadwal.',
    problem: 'Pengumuman kelulusan dan jadwal berada di 1 tempat, tetapi setiap siswa tetap memerlukan halaman berdasarkan NIS dan PDF yang dapat disimpan.',
    metric: '1 halaman per NIS siswa',
    body: [
      { kind: 'p', text: 'Sistem berbasis web yang dibangun dengan Tailwind CSS dan diterapkan di Vercel, dirancang untuk mengelola pengumuman kelulusan sekolah, data siswa, dan jadwal akademik.' },
      { kind: 'h3', text: 'Fitur utama' },
      { kind: 'ul', items: [
        { label: 'Halaman Publik / Siswa', text: 'Daftar pengumuman, halaman dinamis per siswa (`/siswa/[nis]`), dan fitur ekspor PDF (melalui html2pdf).' },
        { label: 'Dashboard Admin', text: 'Ringkasan statistik, pengelolaan data siswa, pengelolaan pengumuman/surat, dan pembaruan jadwal.' },
        { label: 'Teknologi & Utilitas', text: 'Autentikasi token berbasis cookie (js-cookie), Axios untuk permintaan HTTP, unggah berkas (FilePond), ekspor PDF/Excel (jsPDF / xlsx), dan styling Tailwind CSS (`src/app/globals.css`).' },
      ] },
    ],
  },
  lokakasir: {
    title: 'LokaKasir',
    tagline: 'POS dan manajemen operasional untuk bisnis ritel.',
    problem: 'Kasir, pengendalian stok, dan pelaporan keuangan harus menjadi 1 sistem operasional bagi bisnis ritel yang membutuhkan total secara real-time.',
    metric: '1 sistem, dari kasir ke buku besar',
    body: [
      { kind: 'p', text: 'LokaKasir adalah sistem perangkat lunak kelas enterprise yang dirancang untuk mengotomatisasi, mengintegrasikan, dan menyederhanakan seluruh rantai operasional sebuah bisnis komersial — dari transaksi Point of Sale (POS) hingga manajemen keuangan lanjutan.' },
      { kind: 'p', text: 'Sistem ini secara khusus dirancang untuk bisnis skala kecil hingga besar yang menuntut akurasi tinggi, pemrosesan transaksi cepat, dan transparansi data secara real-time.' },
      { kind: 'p', text: 'Rantai dimulai di kasir, di mana transaksi harus cepat dan stok yang dikonsumsi harus tepat. Dari sana catatan yang sama memberi makan inventaris dan sisi keuangan, sehingga total di layar dan buku besar cocok tanpa entri kedua di akhir hari. PostgreSQL menyimpan catatan dan menegakkan aturan tulis, ASP.NET melayani API, React merender layar operator, serta nginx dan Docker menjaga deployment tetap di satu server.' },
    ],
  },
};

export const register: Record<string, string> = {
  'absensi-plus': 'Sistem absensi sederhana untuk sekolah dan kantor dengan integrasi biometrik ZKTeco',
  'bsd-mart': 'bank sampah digital untuk masyarakat desa mengelola pengumpulan dan daur ulang sampah',
};

export const experience: Record<string, string> = {
  'experience-1': 'Membangun dan memelihara aplikasi bisnis, berkontribusi pada layanan backend, implementasi basis data, antarmuka frontend, dan infrastruktur deployment.',
  'experience-2': 'Menyelesaikan program magang yang berfokus pada pengembangan sistem absensi berbasis web.',
};

export const education: Record<string, { program: string; focus: string }> = {
  current: {
    program: 'Sistem Informasi',
    focus: 'Sistem informasi untuk proses bisnis dan data',
  },
};

export const recognition: Record<string, {
  title: string;
  issuer: string;
  detail: string;
  metric: string;
}> = {
  'recognition-1': {
    title: 'Medal Silver — Elektronik dan IoT',
    issuer: 'Indonesia International Invention Expo (I3E) 2026',
    detail: 'Dianugerahkan Medal Silver untuk Binexa, proyek smart trash bin berbasis IoT, dalam kategori Elektronik dan IoT di Indonesia International Invention Expo 2026.',
    metric: 'Medal Silver',
  },
  'recognition-2': {
    title: 'Juara 1 — Desain Web',
    issuer: 'Dekan Cup, Fakultas Teknik, Universitas Muria Kudus',
    detail: 'Meraih juara pertama dalam kompetisi Desain Web pada Dekan Cup Fakultas Teknik.',
    metric: 'Juara 1',
  },
  'recognition-3': {
    title: 'Juara 2 — Teknologi Web',
    issuer: 'Lomba Kompetensi Siswa (LKS), Kabupaten Kudus',
    detail: 'Meraih juara kedua dalam kategori Teknologi Web pada Lomba Kompetensi Siswa Kabupaten Kudus.',
    metric: 'Juara 2',
  },
  'recognition-4': {
    title: 'Finalist — IT Business Case',
    issuer: 'IT Fest X FTJ 2025, Universitas Muria Kudus',
    detail: 'Terpilih sebagai finalis dalam kompetisi IT Business Case dengan tema "Digitalisasi Proses Bisnis"',
    metric: 'Finalist',
  },
  'recognition-5': {
    title: 'Visualisasi Data',
    issuer: 'Dicoding',
    detail: 'Menyelesaikan program belajar yang berfokus pada visualisasi data dan penyampaian data secara efektif.',
    metric: 'Sertifikat',
  },
  'recognition-6': {
    title: 'JavaScript Intermediate',
    issuer: 'Sololearn',
    detail: 'Menyelesaikan program belajar JavaScript Intermediate dan memperkuat keterampilan pemrograman JavaScript praktis.',
    metric: 'Sertifikat',
  },
  'recognition-7': {
    title: 'Pemrograman',
    issuer: 'Codepolitan',
    detail: 'Menyelesaikan program belajar pemrograman melalui Codepolitan.',
    metric: 'Sertifikat',
  },
};
