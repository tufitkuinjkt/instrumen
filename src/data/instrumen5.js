import { SHARED_IDENTITY_FIELDS } from './identity';

export const INSTRUMEN_5_META = {
  code: 'Instrumen 5',
  title: 'Instrumen Supervisi Administrasi dan Sarana Prasarana',
  subtitle: 'Instrumen 5 · Supervisi PPKB Guru PAI · Direktorat Pendidikan Agama Islam, Kementerian Agama RI',
  instruction:
    'Pilih Ya atau Tidak pada setiap butir pemeriksaan dan tambahkan catatan bila diperlukan. Ringkasan per bagian dihitung otomatis.',
  sourceNote:
    'Catatan sumber: nomor butir mengikuti slide; bagian D (butir 14–20) tidak tampil di slide sumber, sehingga tidak dimuat di sini.',
};

export const INSTRUMEN_5_IDENTITY_FIELDS = [
  ...SHARED_IDENTITY_FIELDS,
  {
    key: 'ruangan',
    label: 'Ruangan',
    placeholder: 'Contoh: Ruang Kelas A / Aula Utama / Lab PAI',
    type: 'text',
    required: true,
    fullWidth: true,
  },
];

export const INSTRUMEN_5_SECTIONS = [
  {
    id: 'A',
    code: 'A',
    title: 'Isi buku panduan',
    items: [
      { id: 'adm_1', no: 1, text: 'Nama program atau kegiatan' },
      { id: 'adm_2', no: 2, text: 'Tujuan kegiatan' },
      { id: 'adm_3', no: 3, text: 'Jadwal kegiatan' },
      { id: 'adm_4', no: 4, text: 'Tempat dan waktu kegiatan' },
      { id: 'adm_5', no: 5, text: 'Struktur program' },
      { id: 'adm_6', no: 6, text: 'Daftar narasumber, pengajar, peserta' },
    ],
  },
  {
    id: 'B',
    code: 'B',
    title: 'Ketersediaan daftar hadir',
    items: [
      { id: 'adm_7', no: 7, text: 'Daftar hadir peserta pelatihan' },
      { id: 'adm_8', no: 8, text: 'Daftar hadir pengajar' },
    ],
  },
  {
    id: 'C',
    code: 'C',
    title: 'Pengaturan kelas di LMS',
    items: [
      { id: 'adm_9', no: 9, text: 'Semua peserta tes substansi terdaftar di LMS.' },
      { id: 'adm_10', no: 10, text: 'Pengajar terdaftar di LMS.' },
      { id: 'adm_11', no: 11, text: 'Setiap kelas berisi maksimal 40 peserta.' },
      { id: 'adm_12', no: 12, text: 'Setiap kelas memiliki minimal 2 pengajar.' },
      { id: 'adm_13', no: 13, text: 'Peserta dapat mengakses LMS.' },
    ],
  },
  {
    id: 'E',
    code: 'E',
    title: 'Prasarana pelatihan',
    items: [
      { id: 'adm_21', no: 21, text: 'Ruang belajar dapat menampung 30–40 peserta.' },
      { id: 'adm_22', no: 22, text: 'Daya listrik mencukupi kebutuhan laptop pengajar dan peserta.' },
      { id: 'adm_23', no: 23, text: 'Panitia memiliki ruang sekretariat.' },
      { id: 'adm_24', no: 24, text: 'Tempat ibadah memadai.' },
      { id: 'adm_25', no: 25, text: 'Toilet tersedia, kondisi baik dan bersih' },
    ],
  },
  {
    id: 'F',
    code: 'F',
    title: 'Sarana pelatihan',
    items: [
      { id: 'adm_26', no: 26, text: 'Meja dan kursi cukup untuk semua pengajar dan peserta.' },
      { id: 'adm_27', no: 27, text: 'Jaringan internet memadai.' },
      { id: 'adm_28', no: 28, text: 'Sekretariat memiliki printer, laptop, dan perlengkapan pelatihan.' },
      { id: 'adm_29', no: 29, text: 'Proyektor LCD dan layar tersedia.' },
      { id: 'adm_30', no: 30, text: 'Pengeras suara, papan kertas (flipchart), dan spidol tersedia.' },
      { id: 'adm_31', no: 31, text: 'Steker, stopkontak, dan kabel tersedia.' },
      { id: 'adm_32', no: 32, text: 'Perlengkapan P3K tersedia.' },
    ],
  },
];

export const ALL_INSTRUMEN_5_ITEMS = INSTRUMEN_5_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({
    ...item,
    sectionCode: section.code,
  }))
);
