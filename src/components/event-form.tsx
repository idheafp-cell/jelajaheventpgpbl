import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { CategoryDock } from '@/components/filter-tabs';
import { Button } from '@/components/jelajah-ui';
import { OsmMap } from '@/components/osm-map';
import { Palette, Font } from '@/constants/jelajah';
import { pickEventPhoto } from '@/lib/event-photos';
import { validateEventForm, type EventFormValues } from '@/lib/events';
import { getCurrentCoordinates } from '@/lib/get-coordinates';

type Props = {
  initial: EventFormValues;
  submitLabel: string;
  /** foto yang sudah tersimpan (mode edit) */
  savedPhoto?: string | null;
  /** photo: undefined = tidak diubah, null = dihapus, string = foto baru */
  onSubmit: (values: EventFormValues, photo: string | null | undefined) => Promise<void>;
};

export function EventForm({ initial, submitLabel, savedPhoto = null, onSubmit }: Props) {
  const [newPhoto, setNewPhoto] = useState<string | null | undefined>(undefined);
  const [picking, setPicking] = useState(false);
  const photo = newPhoto === undefined ? savedPhoto : newPhoto;
  const [values, setValues] = useState<EventFormValues>(initial);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = <K extends keyof EventFormValues>(key: K, value: EventFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const lat = Number(values.latitude);
  const lng = Number(values.longitude);
  const hasPoint = values.latitude.trim() !== '' && values.longitude.trim() !== '' && Number.isFinite(lat) && Number.isFinite(lng);

  const setPoint = (latitude: number, longitude: number) => {
    setValues((v) => ({ ...v, latitude: latitude.toFixed(7), longitude: longitude.toFixed(7) }));
  };

  const useMyLocation = async () => {
    setLocating(true);
    const result = await getCurrentCoordinates();
    setLocating(false);
    if (result) {
      const [la, lo] = result.coords.split(',').map(Number);
      setPoint(la, lo);
    }
  };

  const choosePhoto = async () => {
    setPicking(true);
    try {
      const picked = await pickEventPhoto();
      if (picked) setNewPhoto(picked);
    } catch (e) {
      console.error(e);
      Alert.alert('Foto tidak bisa dipakai', e instanceof Error ? e.message : 'Coba foto lain.');
    } finally {
      setPicking(false);
    }
  };

  const submit = async () => {
    const errors = validateEventForm(values);
    if (errors.length > 0) {
      Alert.alert('Periksa kembali data Anda', errors.map((e) => `• ${e}`).join('\n'));
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(values, newPhoto);
    } catch (e) {
      console.error(e);
      Alert.alert('Gagal menyimpan', 'Anda mungkin tidak punya izin, atau koneksi bermasalah.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <Text style={styles.section}>Informasi acara</Text>
      <Field label="Nama event *">
        <TextInput
          style={styles.input}
          value={values.name}
          onChangeText={(t) => set('name', t)}
          placeholder="Contoh: Festival Kuliner Nusantara"
          placeholderTextColor="#9aa5a5"
        />
      </Field>

      <Field label="Kategori *">
        <CategoryDock
          includeAll={false}
          value={values.category}
          onChange={(category) => set('category', category)}
          style={styles.dock}
        />
      </Field>

      <Field label="Foto acara (opsional)">
        {photo && (
          <View style={styles.photo}>
            <Image source={{ uri: photo }} style={styles.preview} />
          </View>
        )}
        <View style={styles.row}>
          <Button
            title={photo ? 'Ganti foto' : 'Pilih dari galeri'}
            variant="ghost"
            onPress={choosePhoto}
            loading={picking}
            style={styles.half}
          />
          {photo && <Button title="Hapus foto" variant="ghost" onPress={() => setNewPhoto(null)} style={styles.half} />}
        </View>
      </Field>

      <Field label="Tautan video (opsional)">
        <TextInput
          style={styles.input}
          value={values.videoUrl}
          onChangeText={(t) => set('videoUrl', t)}
          placeholder="https://.../video.mp4"
          placeholderTextColor="#9aa5a5"
          autoCapitalize="none"
          keyboardType="url"
        />
      </Field>

      <Field label="Deskripsi *">
        <TextInput
          style={[styles.input, styles.textarea]}
          value={values.description}
          onChangeText={(t) => set('description', t)}
          placeholder="Ceritakan daya tarik utama event..."
          placeholderTextColor="#9aa5a5"
          multiline
        />
      </Field>

      <Text style={styles.section}>Kapan</Text>
      <View style={styles.row}>
        <View style={styles.half}>
          <Field label="Tanggal mulai *">
            <TextInput
              style={styles.input}
              value={values.startDate}
              onChangeText={(t) => set('startDate', t)}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9aa5a5"
              autoCapitalize="none"
            />
          </Field>
        </View>
        <View style={styles.half}>
          <Field label="Tanggal selesai *">
            <TextInput
              style={styles.input}
              value={values.endDate}
              onChangeText={(t) => set('endDate', t)}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9aa5a5"
              autoCapitalize="none"
            />
          </Field>
        </View>
      </View>
      <Field label="Waktu mulai (opsional)">
        <TextInput
          style={styles.input}
          value={values.eventTime}
          onChangeText={(t) => set('eventTime', t)}
          placeholder="HH:mm, contoh 19:30"
          placeholderTextColor="#9aa5a5"
          autoCapitalize="none"
        />
      </Field>

      <Text style={styles.section}>Di mana</Text>
      <Field label="Nama lokasi *">
        <TextInput
          style={styles.input}
          value={values.locationName}
          onChangeText={(t) => set('locationName', t)}
          placeholder="Contoh: Stadion Kridosono"
          placeholderTextColor="#9aa5a5"
        />
      </Field>
      <Field label="Alamat lengkap *">
        <TextInput
          style={styles.input}
          value={values.address}
          onChangeText={(t) => set('address', t)}
          placeholder="Jalan, kelurahan, kabupaten/kota"
          placeholderTextColor="#9aa5a5"
        />
      </Field>
      <View style={styles.row}>
        <View style={styles.half}>
          <Field label="Latitude *">
            <TextInput
              style={styles.input}
              value={values.latitude}
              onChangeText={(t) => set('latitude', t)}
              placeholder="-7.7956000"
              placeholderTextColor="#9aa5a5"
              keyboardType="numbers-and-punctuation"
            />
          </Field>
        </View>
        <View style={styles.half}>
          <Field label="Longitude *">
            <TextInput
              style={styles.input}
              value={values.longitude}
              onChangeText={(t) => set('longitude', t)}
              placeholder="110.3695000"
              placeholderTextColor="#9aa5a5"
              keyboardType="numbers-and-punctuation"
            />
          </Field>
        </View>
      </View>

      <Button
        title="Ambil lokasi saya saat ini"
        variant="ghost"
        onPress={useMyLocation}
        loading={locating}
      />

      <Text style={styles.hint}>Ketuk peta untuk mengisi koordinat, atau geser penanda untuk memperbaikinya.</Text>
      <View style={styles.mapWrap}>
        <OsmMap
          point={hasPoint ? { latitude: lat, longitude: lng } : null}
          onPick={(p) => setPoint(p.latitude, p.longitude)}
        />
      </View>

      <Button title={submitLabel} onPress={submit} loading={submitting} style={styles.submit} />
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.bg },
  content: { padding: 16, paddingBottom: 40, gap: 6 },
  section: { fontSize: 16, fontFamily: Font.bold, color: Palette.ink, marginTop: 14, marginBottom: 4 },
  field: { gap: 6, marginBottom: 8 },
  label: { fontSize: 13, fontFamily: Font.bold, color: Palette.inkSoft },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: Palette.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Palette.white,
    color: Palette.ink,
  },
  textarea: { minHeight: 110, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  dock: { paddingHorizontal: 0 },
  hint: { fontFamily: Font.regular, fontSize: 12, color: Palette.inkSoft, marginTop: 10 },
  mapWrap: { height: 240, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Palette.line },
  photo: { alignItems: 'center', paddingVertical: 8 },
  preview: { width: 180, height: 180, borderRadius: 10 },
  submit: { marginTop: 16 },
});
