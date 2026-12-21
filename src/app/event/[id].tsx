import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { get, ref, update } from 'firebase/database';

import { EventForm } from '@/components/event-form';
import { Palette, Font } from '@/constants/jelajah';
import { canEditEvent, useAuth } from '@/lib/auth-context';
import { saveEventPhoto, useEventPhoto } from '@/lib/event-photos';
import { eventToForm, formToPayload, parseEvent, type EventItem } from '@/lib/events';
import { db } from '@/lib/firebase';

export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, role, loading: authLoading } = useAuth();
  // undefined = masih memuat, null = tidak ditemukan
  const [event, setEvent] = useState<EventItem | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    get(ref(db, `events/${id}`))
      .then((snap) => active && setEvent(parseEvent(String(id), snap.val())))
      .catch(() => active && setEvent(null));
    return () => {
      active = false;
    };
  }, [id]);

  const savedPhoto = useEventPhoto(event?.id);

  const allowed = !!event && !authLoading && canEditEvent(event, user, role);

  // Hanya admin atau pembuat event yang boleh membuka form edit.
  useEffect(() => {
    if (event && !authLoading && !allowed) {
      Alert.alert('Tidak Diizinkan', 'Anda hanya bisa mengedit event yang Anda tambahkan.');
      router.back();
    }
  }, [event, authLoading, allowed]);

  return (
    <View style={styles.page}>
      <Stack.Screen options={{ title: 'Edit Event' }} />
      {event === undefined || authLoading ? (
        <ActivityIndicator style={styles.center} size="large" color={Palette.accent} />
      ) : event === null ? (
        <Text style={[styles.center, styles.text]}>Event tidak ditemukan.</Text>
      ) : allowed ? (
        <EventForm
          initial={eventToForm(event)}
          submitLabel="Simpan perubahan"
          savedPhoto={savedPhoto}
          onSubmit={async (values, photo) => {
            await update(ref(db, `events/${event.id}`), formToPayload(values));
            let message = 'Event berhasil diperbarui.';
            if (photo !== undefined) {
              try {
                await saveEventPhoto(event.id, photo);
              } catch (e) {
                console.error(e);
                message = 'Data tersimpan, tetapi fotonya gagal. Periksa Rules Firebase.';
              }
            }
            Alert.alert('Berhasil', message, [
              { text: 'OK', onPress: () => router.back() },
            ]);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Palette.bg },
  center: { marginTop: 80, alignSelf: 'center' },
  text: { color: Palette.inkSoft, fontFamily: Font.regular, fontSize: 16 },
});
