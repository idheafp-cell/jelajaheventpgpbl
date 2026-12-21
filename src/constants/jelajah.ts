// Latar putih dingin, tinta nila gelap, satu aksen kobalt; warna terang hanya menandai kategori.

export const Palette = {
  ink: '#16132b',
  inkSoft: '#57536e',
  bg: '#ffffff', // latar halaman
  soft: '#f0f0f7', // latar kontrol
  paper: '#f7f7fb', // kotak isian
  accent: '#3d2ff0', // kobalt
  accentDark: '#2c20c4',
  mustard: '#ffc933',
  sage: '#0f9d58',
  teal: '#007f73',
  purple: '#7b3ff2',
  pink: '#ffd6ea',
  lemon: '#fff0a6',
  lilac: '#e6defd',
  line: '#e4e3ee',
  white: '#ffffff',
  muted: '#8d89a3',
  danger: '#c62b3c',
} as const;

/** Nama huruf yang dimuat di src/app/_layout.tsx. */
export const Font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_800ExtraBold',
  display: 'Unbounded_700Bold', // judul halaman dan tanggal besar
  hand: 'Caveat_700Bold', // tulisan tangan di layar sambutan
} as const;

export type CategoryKey = 'kuliner' | 'musik' | 'olahraga' | 'budaya';

export type CategoryMeta = {
  label: string;
  text: string;
  /** warna latar kartu/badge */
  bg: string;
  /** warna aksen (pin peta, teks badge) */
  color: string;
};

export const CATEGORIES: Record<CategoryKey, CategoryMeta> = {
  kuliner: {
    label: 'Kuliner',
    text: 'Cicipi rasa otentik dari dapur dan pasar pilihan.',
    bg: '#ffe6da',
    color: '#f4581c',
  },
  musik: {
    label: 'Musik',
    text: 'Dengarkan nada dari panggung intim sampai festival.',
    bg: '#ece4ff',
    color: '#7b3ff2',
  },
  olahraga: {
    label: 'Olahraga',
    text: 'Bergerak bersama komunitas di rute istimewa.',
    bg: '#d9f5e6',
    color: '#0b8f50',
  },
  budaya: {
    label: 'Budaya',
    text: 'Rayakan tradisi dan karya yang menjaga cerita.',
    bg: '#ffe0f0',
    color: '#d6247f',
  },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as CategoryKey[];

/** Pusat awal peta: Yogyakarta. */
export const DIY_CENTER = { latitude: -7.7956, longitude: 110.3695 };

/** Batas kasar wilayah Daerah Istimewa Yogyakarta untuk validasi koordinat. */
export const DIY_BOUNDS = {
  latMin: -8.25,
  latMax: -7.4,
  lngMin: 109.95,
  lngMax: 110.95,
};
