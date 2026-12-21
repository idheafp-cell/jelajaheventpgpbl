import { useEffect, useState } from 'react';
import { onValue, ref } from 'firebase/database';

import { CATEGORIES, DIY_BOUNDS, type CategoryKey } from '@/constants/jelajah';
import { db } from './firebase';

export type EventItem = {
  id: string;
  name: string;
  category: CategoryKey;
  description: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD */
  endDate: string;
  /** HH:mm atau string kosong jika waktu belum ditentukan */
  eventTime: string;
  locationName: string;
  address: string;
  latitude: number;
  longitude: number;
  createdBy: string;
};

/** Nilai form event (semua string, seperti isi TextInput). */
export type EventFormValues = {
  name: string;
  category: CategoryKey | '';
  description: string;
  startDate: string;
  endDate: string;
  eventTime: string;
  locationName: string;
  address: string;
  latitude: string;
  longitude: string;
};

export const EMPTY_FORM: EventFormValues = {
  name: '',
  category: '',
  description: '',
  startDate: '',
  endDate: '',
  eventTime: '',
  locationName: '',
  address: '',
  latitude: '',
  longitude: '',
};

// ---------- Tanggal ----------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Tanggal hari ini (waktu lokal perangkat) dalam format YYYY-MM-DD. */
export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Date -> YYYY-MM-DD (waktu lokal). */
export function dateToISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Date -> HH:mm (waktu lokal). */
export function dateToTime(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** YYYY-MM-DD -> Date pada tengah malam waktu lokal. */
export function isoToDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** true jika string adalah tanggal valid berformat YYYY-MM-DD. */
export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function isTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function dateRangeLabel(event: Pick<EventItem, 'startDate' | 'endDate'>): string {
  return event.startDate === event.endDate
    ? formatDate(event.startDate)
    : `${formatDate(event.startDate)} – ${formatDate(event.endDate)}`;
}

export function timeLabel(event: Pick<EventItem, 'eventTime'>): string {
  return event.eventTime ? `${event.eventTime} WIB` : 'Waktu tentatif';
}

export type EventStatus = 'berlangsung' | 'akan-datang' | 'selesai';

export function eventStatus(
  event: Pick<EventItem, 'startDate' | 'endDate'>,
  today: string = todayISO()
): EventStatus {
  if (event.endDate < today) return 'selesai';
  if (event.startDate > today) return 'akan-datang';
  return 'berlangsung';
}

// ---------- Filter ----------

export type EventFilter = {
  category: CategoryKey | '';
  dateFrom: string;
  dateTo: string;
};

export const EMPTY_FILTER: EventFilter = { category: '', dateFrom: '', dateTo: '' };

/** Mengembalikan pesan error, atau null jika filter valid. */
export function validateFilter(filter: EventFilter): string | null {
  const { dateFrom, dateTo } = filter;
  if (dateFrom && !dateTo) return 'Tanggal akhir harus diisi untuk menggunakan rentang waktu.';
  if (dateTo && !dateFrom) return 'Tanggal awal harus diisi untuk menggunakan rentang waktu.';
  if (dateFrom && !isISODate(dateFrom)) return 'Tanggal awal harus berformat YYYY-MM-DD.';
  if (dateTo && !isISODate(dateTo)) return 'Tanggal akhir harus berformat YYYY-MM-DD.';
  if (dateFrom && dateTo && dateTo < dateFrom) {
    return 'Tanggal akhir harus sama dengan atau setelah tanggal awal.';
  }
  return null;
}

/**
 * Event lolos jika kategorinya cocok dan rentang tanggalnya beririsan:
 * startDate <= dateTo DAN endDate >= dateFrom (sama seperti referensi).
 */
export function applyFilter(events: EventItem[], filter: EventFilter): EventItem[] {
  const hasRange = !!filter.dateFrom && !!filter.dateTo;
  return events.filter((e) => {
    if (filter.category && e.category !== filter.category) return false;
    if (hasRange && !(e.startDate <= filter.dateTo && e.endDate >= filter.dateFrom)) return false;
    return true;
  });
}

// ---------- Data Firebase ----------

function normalize(id: string, raw: any): EventItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const category = raw.category as CategoryKey;
  const latitude = Number(raw.latitude);
  const longitude = Number(raw.longitude);
  if (
    typeof raw.name !== 'string' ||
    !(category in CATEGORIES) ||
    typeof raw.startDate !== 'string' ||
    typeof raw.endDate !== 'string' ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }
  return {
    id,
    name: raw.name,
    category,
    description: typeof raw.description === 'string' ? raw.description : '',
    startDate: raw.startDate,
    endDate: raw.endDate,
    eventTime: typeof raw.eventTime === 'string' ? raw.eventTime : '',
    locationName: typeof raw.locationName === 'string' ? raw.locationName : '',
    address: typeof raw.address === 'string' ? raw.address : '',
    latitude,
    longitude,
    createdBy: typeof raw.createdBy === 'string' ? raw.createdBy : '',
  };
}

export function parseEvent(id: string, raw: unknown): EventItem | null {
  return normalize(id, raw);
}

const byDate = (a: EventItem, b: EventItem) =>
  a.startDate.localeCompare(b.startDate) || a.name.localeCompare(b.name);

/**
 * Berlangganan seluruh event secara realtime, diurutkan dari tanggal terdekat.
 * Jika Firebase tidak bisa dibaca, daftar kosong dan pesan error diisi.
 */
export function useEvents() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return onValue(
      ref(db, 'events'),
      (snapshot) => {
        const data = snapshot.val() ?? {};
        const list = Object.keys(data)
          .map((id) => normalize(id, data[id]))
          .filter((e): e is EventItem => e !== null)
          .sort(byDate);
        setEvents(list);
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setEvents([]);
        setError('Data acara tidak bisa dibaca. Periksa koneksi dan Rules Firebase.');
        setLoading(false);
      }
    );
  }, []);

  return { events, loading, error };
}

// ---------- Validasi form ----------

/** Daftar pesan error; kosong berarti form valid. */
export function validateEventForm(v: EventFormValues): string[] {
  const errors: string[] = [];
  const name = v.name.trim();
  if (!name) errors.push('Nama event wajib diisi.');
  else if (name.length > 150) errors.push('Nama event maksimal 150 karakter.');

  if (!v.category) errors.push('Kategori wajib dipilih.');

  const description = v.description.trim();
  if (!description) errors.push('Deskripsi wajib diisi.');
  else if (description.length > 2000) errors.push('Deskripsi maksimal 2000 karakter.');

  if (!isISODate(v.startDate)) errors.push('Tanggal mulai wajib diisi dengan format YYYY-MM-DD.');
  if (!isISODate(v.endDate)) errors.push('Tanggal selesai wajib diisi dengan format YYYY-MM-DD.');
  if (isISODate(v.startDate) && isISODate(v.endDate) && v.endDate < v.startDate) {
    errors.push('Tanggal selesai harus sama dengan atau setelah tanggal mulai.');
  }

  if (v.eventTime.trim() && !isTime(v.eventTime.trim())) {
    errors.push('Waktu mulai harus berformat HH:mm (contoh 19:30).');
  }

  const locationName = v.locationName.trim();
  if (!locationName) errors.push('Nama lokasi wajib diisi.');
  else if (locationName.length > 150) errors.push('Nama lokasi maksimal 150 karakter.');

  const address = v.address.trim();
  if (!address) errors.push('Alamat wajib diisi.');
  else if (address.length > 255) errors.push('Alamat maksimal 255 karakter.');

  const lat = Number(v.latitude);
  const lng = Number(v.longitude);
  if (!v.latitude.trim() || !Number.isFinite(lat)) errors.push('Latitude wajib berupa angka.');
  if (!v.longitude.trim() || !Number.isFinite(lng)) errors.push('Longitude wajib berupa angka.');
  if (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    v.latitude.trim() &&
    v.longitude.trim() &&
    (lat < DIY_BOUNDS.latMin || lat > DIY_BOUNDS.latMax || lng < DIY_BOUNDS.lngMin || lng > DIY_BOUNDS.lngMax)
  ) {
    errors.push('Koordinat berada di luar wilayah Daerah Istimewa Yogyakarta.');
  }

  return errors;
}

/** Mengubah nilai form (yang sudah valid) menjadi data yang disimpan di Firebase. */
export function formToPayload(v: EventFormValues) {
  return {
    name: v.name.trim(),
    category: v.category as CategoryKey,
    description: v.description.trim(),
    startDate: v.startDate,
    endDate: v.endDate,
    eventTime: v.eventTime.trim(),
    locationName: v.locationName.trim(),
    address: v.address.trim(),
    latitude: Number(v.latitude),
    longitude: Number(v.longitude),
  };
}

export function eventToForm(e: EventItem): EventFormValues {
  return {
    name: e.name,
    category: e.category,
    description: e.description,
    startDate: e.startDate,
    endDate: e.endDate,
    eventTime: e.eventTime,
    locationName: e.locationName,
    address: e.address,
    latitude: String(e.latitude),
    longitude: String(e.longitude),
  };
}
