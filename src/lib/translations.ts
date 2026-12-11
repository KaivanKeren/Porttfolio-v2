/**
 * Indonesian counterparts of the content stored in src/content/projects/*.mdx.
 *
 * This file is a translation, not a rewrite: tagline, problem and metric mirror
 * the MDX frontmatter, and `body` mirrors the MDX prose in the same order and
 * structure. When an MDX file changes, change its entry here in the same edit.
 *
 * Both languages ship in one document and are switched by the `data-lang`
 * attribute on <html> through the `[data-lang-only]` rule in global.css. The
 * block renderer in work/[...slug].astro keeps headings and bold feature
 * labels intact — unlike a textContent swap, which would flatten them.
 */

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
      { kind: 'p', text: 'Sistem ini dibuat untuk orang yang menutup pembukuan, bukan hanya untuk orang yang memindahkan barang. PostgreSQL menyimpan penerimaan, pengeluaran, dan lapisan biaya, dengan aturan costing ditegakkan di database sehingga klien kedua tidak dapat menulis saldo yang mengabaikan FIFO. ASP.NET melayani pergerakan, sementara Docker dan nginx menjaga seluruh sistem tetap di satu server — kendala yang sama dengan semua proyek di situs ini.' },
      { kind: 'p', text: 'Daftar stok adalah layar utama: tabel baris dengan jumlah dan nilai, serta satu baris yang dibuka ke lapisan FIFO di balik nilainya. Saat suatu barang tidak memiliki stok, kontrol lapisannya dinonaktifkan, bukan ditampilkan kosong, karena tidak ada lagi yang perlu dihitung.' },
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
  // 'absensi-plus': {
  //   title: 'AbsensiPlus',
  //   tagline: 'Sistem absensi berbasis ZKTeco dengan manajemen web terpusat, pemantauan, dan pelaporan.',
  //   problem: 'Catatan absensi dari perangkat ZKTeco memerlukan sistem terpusat untuk mengelola data karyawan, memantau kehadiran, mengatur jadwal, dan menghasilkan laporan yang akurat.',
  //   metric: 'Integrasi ZKTeco, manajemen web terpusat',
  //   body: [
  //     { kind: 'p', text: 'AbsensiPlus adalah sistem manajemen absensi berbasis web yang terintegrasi dengan perangkat absensi biometrik ZKTeco. Sistem ini memusatkan data kehadiran yang dikumpulkan dari perangkat yang terhubung, memungkinkan administrator mengelola pengguna, memantau catatan kehadiran, mengonfigurasi jadwal, dan menghasilkan laporan melalui satu aplikasi web.' },
  //     { kind: 'h3', text: 'Fitur utama' },
  //     { kind: 'ul', items: [
  //       { label: 'Integrasi Perangkat ZKTeco', text: 'Terhubung dengan perangkat absensi ZKTeco untuk mengambil dan menyinkronkan catatan kehadiran secara otomatis.' },
  //       { label: 'Manajemen Data Terpusat', text: 'Kelola data karyawan/anggota, struktur organisasi, dan catatan kehadiran melalui dashboard berbasis web.' },
  //       { label: 'Pemantauan Kehadiran', text: 'Lihat log kehadiran, waktu check-in dan check-out, keterlambatan, dan ringkasan kehadiran.' },
  //       { label: 'Manajemen Jadwal', text: 'Konfigurasikan jadwal kerja, shift, dan aturan kehadiran.' },
  //       { label: 'Pelaporan & Analitik', text: 'Hasilkan laporan kehadiran dengan opsi filter dan ekspor (CSV/Excel/PDF).' },
  //       { label: 'Sinkronisasi Data', text: 'Sinkronkan catatan kehadiran antara perangkat ZKTeco dan sistem pusat.' },
  //       { label: 'Akses Berbasis Peran', text: 'Akses khusus untuk administrator, manajer, dan pengguna berwenang lainnya.' },
  //     ] },
  //   ],
  // },
  // 'bsd-mart': {
  //   title: 'BSD Mart',
  //   tagline: 'Operasi bank sampah digital: pengumpulan, daur ulang, dan pelacakan keberlanjutan.',
  //   problem: 'Bank sampah harus melacak pengumpulan, daur ulang, dan keberlanjutan di 1 tempat, dengan saldo yang tetap bermakna bagi penyetor.',
  //   metric: '3 operasi, 1 catatan',
  //   body: [
  //     { kind: 'p', text: 'Aplikasi web berbasis Laravel yang dirancang untuk mengelola operasi bank sampah secara digital. Platform ini mengatur dan melacak proses pengumpulan sampah, kegiatan daur ulang, serta berbagai inisiatif keberlanjutan.' },
  //     { kind: 'p', text: 'Pengumpulan dimulai dari timbangan: sampah ditimbang, diberi nilai, dan dikreditkan ke penyetor. Dari sana material bergerak melalui jalur daur ulang, sementara inisiatif keberlanjutan dicatat di sampingnya, bukan di lembar terpisah. Catatan pengumpulan dan saldo berada dalam sistem yang sama, sehingga setoran tidak perlu disalin ke buku besar kedua sebelum dihitung.' },
  //   ],
  // },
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

/** The shallow /work register — one clause per entry. */
export const register: Record<string, string> = {
  'absensi-plus': 'Sistem absensi sederhana untuk sekolah dan kantor dengan integrasi biometrik ZKTeco',
  'bsd-mart': 'bank sampah digital untuk masyarakat desa mengelola pengumpulan dan daur ulang sampah',
};

/** Experience summaries, shared by the home register and the CV. */
export const experience: Record<string, string> = {
  'experience-1': 'Membangun dan memelihara aplikasi bisnis, berkontribusi pada layanan backend, implementasi basis data, antarmuka frontend, dan infrastruktur deployment.',
  'experience-2': 'Menyelesaikan program magang yang berfokus pada pengembangan sistem absensi berbasis web.',
};

export const educationFocus = 'Sistem informasi untuk proses bisnis dan data';

/** Indonesian counterparts for the education register on the front page.
    Kept beside the CV's `educationFocus` so the two stay in step. */
export const education: Record<string, { program: string; focus: string }> = {
  current: {
    program: 'Sistem Informasi',
    focus: 'Sistem informasi untuk proses bisnis dan data',
  },
};

/** Indonesian counterparts for the recognition register. Replace these
    together with src/content/data/recognition.json — the rows ship in one
    document and the language toggle only switches `data-lang`. */
export const recognition: Record<string, {
  title: string;
  issuer: string;
  detail: string;
  metric: string;
}> = {
  'recognition-1': {
    title: 'Juara 1 — Desain Web',
    issuer: 'Dekan Cup, Fakultas Teknik, Universitas Muria Kudus',
    detail: 'Meraih juara pertama dalam kompetisi Desain Web pada Dekan Cup Fakultas Teknik.',
    metric: 'Juara 1',
  },
  'recognition-2': {
    title: 'Juara 2 — Teknologi Web',
    issuer: 'Lomba Kompetensi Siswa (LKS), Kabupaten Kudus',
    detail: 'Meraih juara kedua dalam kategori Teknologi Web pada Lomba Kompetensi Siswa Kabupaten Kudus.',
    metric: 'Juara 2',
  },
  'recognition-3': {
    title: 'Visualisasi Data',
    issuer: 'Dicoding',
    detail: 'Menyelesaikan program belajar yang berfokus pada visualisasi data dan penyampaian data secara efektif.',
    metric: 'Sertifikat',
  },
  'recognition-4': {
    title: 'JavaScript Intermediate',
    issuer: 'Sololearn',
    detail: 'Menyelesaikan program belajar JavaScript Intermediate dan memperkuat keterampilan pemrograman JavaScript praktis.',
    metric: 'Sertifikat',
  },
  'recognition-5': {
    title: 'Pemrograman',
    issuer: 'Codepolitan',
    detail: 'Menyelesaikan program belajar pemrograman melalui Codepolitan.',
    metric: 'Sertifikat',
  },
};
