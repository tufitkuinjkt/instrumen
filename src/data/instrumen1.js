import { SHARED_IDENTITY_FIELDS } from './identity';

export const INSTRUMEN_1_META = {
  code: 'Instrumen 1',
  title: 'Instrumen 1 – Observasi Tatap Muka di Kelas',
  subtitle: 'Supervisi PPKB Guru PAI · Direktorat Pendidikan Agama Islam, Kementerian Agama RI',
  scaleDescription:
    'Skala penilaian: 4 = seluruh indikator terpenuhi; 3 = dua indikator atau lebih, tetapi tidak semua; 2 = satu indikator terpenuhi; 1 = tidak ada indikator terpenuhi.',
  instruction:
    'Isi skor 1–4 per indikator; rata-rata aspek, rata-rata bagian, dan persentase capaian dihitung otomatis.',
};

export const INSTRUMEN_1_SCALE = [
  { value: 1, shortLabel: '1', label: 'Tidak ada indikator terpenuhi', color: 'rose' },
  { value: 2, shortLabel: '2', label: 'Satu indikator terpenuhi', color: 'amber' },
  {
    value: 3,
    shortLabel: '3',
    label: 'Dua indikator atau lebih, tetapi tidak semua',
    color: 'sky',
  },
  { value: 4, shortLabel: '4', label: 'Seluruh indikator terpenuhi', color: 'emerald' },
];

export const INSTRUMEN_1_IDENTITY_FIELDS = SHARED_IDENTITY_FIELDS;

export const INSTRUMEN_1_SECTIONS = [
  {
    id: 'bagian1',
    no: 1,
    shortTitle: 'Bagian 1: Kegiatan Awal',
    title: 'Bagian 1: Kegiatan Awal',
    aspects: [
      {
        code: 'A',
        title: 'Menciptakan suasana positif dan inklusif',
        items: [
          { id: 'b1_1', no: 1, text: 'Menyapa peserta dengan ramah dan menghargai.' },
          { id: 'b1_2', no: 2, text: 'Mengondisikan lingkungan fisik dan psikis peserta pelatihan.' },
        ],
      },
      {
        code: 'B',
        title: 'Menjelaskan tujuan dan manfaat yang jelas (relevansi)',
        items: [
          { id: 'b1_3', no: 3, text: 'Menyampaikan tujuan pembelajaran.' },
          {
            id: 'b1_4',
            no: 4,
            text: 'Mengaitkan materi pembelajaran dengan peran peserta di sekolah atau tanggung jawab baru.',
          },
        ],
      },
      {
        code: 'C',
        title: 'Mendorong keterlibatan awal dan rasa ingin tahu',
        items: [
          { id: 'b1_5', no: 5, text: 'Mengajukan pertanyaan pemantik atau studi kasus singkat.' },
          { id: 'b1_6', no: 6, text: 'Memberi kesempatan peserta berbagi pengalaman terkait topik.' },
        ],
      },
    ],
  },
  {
    id: 'bagian2',
    no: 2,
    shortTitle: 'Bagian 2: Kegiatan Inti',
    title: 'Bagian 2: Kegiatan Inti',
    aspects: [
      {
        code: 'A',
        title: 'Melaksanakan pembelajaran dengan pendekatan MODERAT',
        items: [
          { id: 'b2_1', no: 1, text: 'Menunjukkan pengalaman belajar Mengenali Diri Sendiri' },
          { id: 'b2_2', no: 2, text: 'Memfasilitasi Observasi' },
          { id: 'b2_3', no: 3, text: 'Mendorong peserta melakukan Diskusi.' },
          { id: 'b2_4', no: 4, text: 'Memfasilitasi Eksplorasi.' },
          { id: 'b2_5', no: 5, text: 'Memantik Refleksi.' },
          { id: 'b2_6', no: 6, text: 'Mengembangkan Aksi.' },
          { id: 'b2_7', no: 7, text: 'Merancang Tindak Lanjut.' },
        ],
      },
      {
        code: 'B',
        title: 'Melaksanakan pembelajaran berkesadaran',
        items: [
          { id: 'b2_8', no: 8, text: 'Menunjukkan perhatian kepada peserta selama proses pembelajaran.' },
          { id: 'b2_9', no: 9, text: 'Merespons pertanyaan dan pendapat peserta secara tepat.' },
        ],
      },
      {
        code: 'C',
        title: 'Melaksanakan pembelajaran bermakna',
        items: [
          {
            id: 'b2_10',
            no: 10,
            text: 'Mengaitkan materi dengan pengalaman, pengetahuan awal, dan kebutuhan peserta.',
          },
          { id: 'b2_11', no: 11, text: 'Memberikan contoh konkret yang relevan dengan konteks.' },
        ],
      },
      {
        code: 'D',
        title: 'Melaksanakan pembelajaran menggembirakan',
        items: [
          {
            id: 'b2_12',
            no: 12,
            text: 'Menggunakan metode yang bervariasi sesuai tujuan dan kebutuhan peserta.',
          },
          {
            id: 'b2_13',
            no: 13,
            text: 'Memberikan pengalaman belajar yang relevan dengan alokasi waktu.',
          },
        ],
      },
      {
        code: 'E',
        title: 'Menggunakan sumber belajar/media pembelajaran',
        items: [
          { id: 'b2_14', no: 14, text: 'Melibatkan penggunaan media visual, audio, dan audiovisual.' },
          { id: 'b2_15', no: 15, text: 'Melibatkan penggunaan media interaktif/digital.' },
        ],
      },
    ],
  },
  {
    id: 'bagian3',
    no: 3,
    shortTitle: 'Bagian 3: Kegiatan Penutup',
    title: 'Bagian 3: Kegiatan Penutup',
    aspects: [
      {
        code: 'A',
        title: 'Mendorong refleksi dan pemaknaan',
        items: [
          { id: 'b3_1', no: 1, text: 'Memfasilitasi refleksi terhadap apa yang telah dipelajari.' },
          {
            id: 'b3_2',
            no: 2,
            text: 'Membantu peserta mengidentifikasi kekuatan dan area yang perlu ditingkatkan.',
          },
          { id: 'b3_3', no: 3, text: 'Membantu peserta mengaitkan pembelajaran dengan tujuan awal mereka.' },
        ],
      },
      {
        code: 'B',
        title: 'Mendorong aplikasi dan transfer pembelajaran',
        items: [
          {
            id: 'b3_4',
            no: 4,
            text: 'Mendorong peserta memikirkan penerapan pembelajaran dalam konteks nyata.',
          },
          { id: 'b3_5', no: 5, text: 'Memberi kesempatan berbagi rencana tindakan (jika relevan).' },
        ],
      },
      {
        code: 'C',
        title: 'Memberikan umpan balik dan penguatan',
        items: [
          {
            id: 'b3_6',
            no: 6,
            text: 'Memberikan umpan balik yang spesifik dan konstruktif selama proses.',
          },
          { id: 'b3_7', no: 7, text: 'Merangkum poin penting dan memberikan penegasan positif.' },
        ],
      },
      {
        code: 'D',
        title: 'Mengevaluasi pembelajaran',
        items: [
          {
            id: 'b3_8',
            no: 8,
            text: 'Menggunakan metode evaluasi yang relevan (misalnya umpan balik lisan, kuesioner singkat).',
          },
        ],
      },
      {
        code: 'E',
        title: 'Menutup sesi dengan jelas',
        items: [
          { id: 'b3_9', no: 9, text: 'Menyampaikan terima kasih dan menutup sesi dengan positif.' },
        ],
      },
    ],
  },
];

export const INSTRUMEN_1_CONCLUSION_FIELDS = [
  {
    key: 'kelebihan',
    label: 'Kelebihan',
    placeholder: 'Tuliskan hal-hal baik / kekuatan fasilitator yang teramati...',
  },
  {
    key: 'areaDitingkatkan',
    label: 'Area yang perlu ditingkatkan',
    placeholder: 'Tuliskan aspek yang masih memerlukan perbaikan atau penguatan...',
  },
  {
    key: 'umpanBalik',
    label: 'Umpan balik',
    placeholder: 'Tuliskan rekomendasi atau tindak lanjut untuk fasilitator...',
  },
];

export const ALL_INSTRUMEN_1_ITEMS = INSTRUMEN_1_SECTIONS.flatMap((section) =>
  section.aspects.flatMap((aspect) =>
    aspect.items.map((item) => ({
      ...item,
      sectionId: section.id,
      aspectCode: aspect.code,
    }))
  )
);
