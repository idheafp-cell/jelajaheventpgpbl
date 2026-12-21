// Lembar detail event.

import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Button, CategoryBadge, StatusBadge, confirmDeleteEvent } from '@/components/jelajah-ui';
import { Palette, Font } from '@/constants/jelajah';
import { canEditEvent, useAuth } from '@/lib/auth-context';
import { useEventPhoto } from '@/lib/event-photos';
import { dateRangeLabel, timeLabel, type EventItem } from '@/lib/events';

// ---------- Lembar detail event ----------

type SheetProps = {
  event: EventItem | null;
  onClose: () => void;
  /** disembunyikan jika sheet dibuka dari halaman peta */
  showMapButton?: boolean;
};

export function EventDetailSheet({ event, onClose, showMapButton = true }: SheetProps) {
  const { user, role } = useAuth();
  const insets = useSafeAreaInsets();
  const photo = useEventPhoto(event?.id);

  return (
    <Modal visible={!!event} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      {event && (
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.sheetContent}>
            {photo && <Image source={{ uri: photo }} style={styles.photo} />}
            <View style={styles.badges}>
              <CategoryBadge category={event.category} />
              <StatusBadge event={event} />
            </View>
            <Text style={styles.sheetTitle}>{event.name}</Text>
            <Text style={styles.sheetText}>{event.description}</Text>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>WAKTU</Text>
              <Text style={styles.infoValue}>
                {dateRangeLabel(event)} · {timeLabel(event)}
              </Text>
              <Text style={styles.infoLabel}>TEMPAT</Text>
              <Text style={styles.infoValue}>{event.locationName}</Text>
              <Text style={styles.sheetText}>{event.address}</Text>
            </View>
            {showMapButton && (
              <Button
                title="Lihat di peta"
                onPress={() => {
                  onClose();
                  router.push({ pathname: '/peta', params: { focus: event.id, t: String(Date.now()) } });
                }}
              />
            )}
            {canEditEvent(event, user, role) && (
              <View style={styles.manage}>
                <Button
                  title="Edit"
                  variant="ghost"
                  style={styles.flex}
                  onPress={() => {
                    onClose();
                    router.push(`/event/${event.id}`);
                  }}
                />
                <Button
                  title="Hapus"
                  variant="dark"
                  style={styles.flex}
                  onPress={() => {
                    onClose();
                    confirmDeleteEvent(event);
                  }}
                />
              </View>
            )}
            <Button title="Tutup" variant="ghost" onPress={onClose} />
          </ScrollView>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },

  backdrop: { flex: 1, backgroundColor: 'rgba(59, 42, 32, 0.45)' },
  sheet: {
    maxHeight: '80%',
    backgroundColor: Palette.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: Palette.line },
  sheetContent: { padding: 20, gap: 12 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 10 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  sheetTitle: { fontFamily: Font.display, fontSize: 22, lineHeight: 30, color: Palette.ink },
  sheetText: { fontFamily: Font.regular, fontSize: 15, lineHeight: 22, color: Palette.inkSoft },
  infoBox: {
    backgroundColor: Palette.paper,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.line,
    padding: 14,
    gap: 4,
  },
  infoLabel: { fontSize: 11, fontFamily: Font.bold, letterSpacing: 1.5, color: Palette.accent, marginTop: 4 },
  infoValue: { fontSize: 15, fontFamily: Font.bold, color: Palette.ink },
  manage: { flexDirection: 'row', gap: 10 },

});
