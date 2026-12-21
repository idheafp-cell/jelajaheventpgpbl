// Foto acara disimpan sebagai teks (data URI JPEG) di Realtime Database, pada node
// terpisah `eventImages/{idEvent}`, supaya daftar acara tidak ikut mengunduh semua foto.

import { useEffect, useState } from 'react';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { onValue, ref, remove, set } from 'firebase/database';

import { db } from '@/lib/firebase';

/** Harus sama dengan batas di database.rules.json. */
const MAX_LENGTH = 300_000;

// Ukuran dicoba dari yang terbaik sampai hasilnya cukup kecil.
const ATTEMPTS = [
  { width: 800, compress: 0.6 },
  { width: 640, compress: 0.5 },
  { width: 480, compress: 0.45 },
];

/** Buka galeri lalu kecilkan foto. Mengembalikan null jika dibatalkan. */
export async function pickEventPhoto(): Promise<string | null> {
  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (picked.canceled) return null;

  const { uri, width } = picked.assets[0];
  for (const attempt of ATTEMPTS) {
    const context = ImageManipulator.manipulate(uri);
    context.resize({ width: Math.min(attempt.width, width || attempt.width), height: null });
    const image = await context.renderAsync();
    const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: attempt.compress, base64: true });
    const dataUri = `data:image/jpeg;base64,${result.base64}`;
    if (result.base64 && dataUri.length <= MAX_LENGTH) return dataUri;
  }
  throw new Error('Foto terlalu besar. Pilih foto lain.');
}

export function saveEventPhoto(eventId: string, photo: string | null): Promise<void> {
  const target = ref(db, `eventImages/${eventId}`);
  return photo ? set(target, photo) : remove(target);
}

// Satu pendengar per acara dipakai bersama dan dibiarkan hidup selama aplikasi berjalan,
// jadi foto yang sama tidak diunduh ulang setiap pindah halaman.
const cache = new Map<string, string | null>();
const listeners = new Map<string, Set<(photo: string | null) => void>>();

function subscribe(eventId: string, listener: (photo: string | null) => void): () => void {
  let group = listeners.get(eventId);
  if (!group) {
    group = new Set();
    listeners.set(eventId, group);
    const publish = (photo: string | null) => {
      cache.set(eventId, photo);
      listeners.get(eventId)?.forEach((fn) => fn(photo));
    };
    onValue(
      ref(db, `eventImages/${eventId}`),
      (snapshot) => publish(typeof snapshot.val() === 'string' ? snapshot.val() : null),
      () => {
        // Gagal dibaca (mis. Rules belum diperbarui): coba lagi saat dibuka berikutnya.
        listeners.delete(eventId);
        cache.delete(eventId);
      }
    );
  }
  group.add(listener);
  if (cache.has(eventId)) listener(cache.get(eventId) ?? null);
  const members = group;
  return () => {
    members.delete(listener);
  };
}

/** Foto sebuah acara, atau null jika tidak ada. Beri id undefined untuk melewati. */
export function useEventPhoto(eventId: string | undefined): string | null {
  const [state, setState] = useState<{ id: string; photo: string | null } | null>(null);

  useEffect(() => {
    if (!eventId) return;
    return subscribe(eventId, (photo) => setState({ id: eventId, photo }));
  }, [eventId]);

  if (!eventId) return null;
  return state?.id === eventId ? state.photo : (cache.get(eventId) ?? null);
}
