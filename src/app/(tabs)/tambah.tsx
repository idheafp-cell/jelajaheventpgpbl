import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { push, ref, set } from 'firebase/database';

import { EventForm } from '@/components/event-form';
import { Button } from '@/components/jelajah-ui';
import { Palette, Font } from '@/constants/jelajah';
import { useAuth } from '@/lib/auth-context';
import { saveEventPhoto } from '@/lib/event-photos';
import { EMPTY_FORM, formToPayload } from '@/lib/events';
import { db } from '@/lib/firebase';

export default function TambahScreen() {
  const { user } = useAuth();
  // Mengganti key mengosongkan form setelah event berhasil disimpan.
  const [formKey, setFormKey] = useState(0);

  if (!user) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <Text style={styles.title}>Masuk untuk menambah acara</Text>
        <Text style={styles.text}>Tamu hanya bisa melihat daftar dan peta.</Text>
        <Button title="Masuk / Daftar" onPress={() => router.push('/login')} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Tambah acara</Text>
      </View>
      <EventForm
        key={formKey}
        initial={EMPTY_FORM}
        submitLabel="Publikasikan event"
        onSubmit={async (values, photo) => {
          const created = push(ref(db, 'events'));
          await set(created, {
            ...formToPayload(values),
            createdBy: user.uid,
            createdAt: Date.now(),
          });
          // Foto disimpan setelah acara ada, karena izinnya dicek lewat data acara.
          let message = 'Titik event berhasil ditambahkan.';
          if (photo && created.key) {
            try {
              await saveEventPhoto(created.key, photo);
            } catch (e) {
              console.error(e);
              message = 'Acara tersimpan, tetapi fotonya gagal. Periksa Rules Firebase, lalu tambahkan lewat Edit.';
            }
          }
          setFormKey((k) => k + 1);
          Alert.alert('Berhasil', message, [{ text: 'Lihat peta', onPress: () => router.push('/peta') }]);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bg },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4, gap: 2 },
  title: { fontFamily: Font.display, fontSize: 22, lineHeight: 30, color: Palette.ink },
  centered: {
    flex: 1,
    backgroundColor: Palette.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 14,
  },
  text: { textAlign: 'center', color: Palette.inkSoft, fontFamily: Font.regular, fontSize: 15 },
});
