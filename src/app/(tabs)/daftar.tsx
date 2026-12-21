import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryDock, SegmentTabs } from '@/components/filter-tabs';
import { MagnifyingGlassIcon } from '@/components/icons';
import { EventDetailSheet } from '@/components/jelajah-native';
import { EmptyState } from '@/components/jelajah-ui';
import { EventArt } from '@/components/scrapbook';
import { CATEGORIES, Font, Palette, type CategoryKey } from '@/constants/jelajah';
import { useEventPhoto } from '@/lib/event-photos';
import { eventStatus, formatDate, timeLabel, useEvents, type EventItem, type EventStatus } from '@/lib/events';

const STATUSES: { key: EventStatus | ''; label: string }[] = [
  { key: '', label: 'Semua' },
  { key: 'berlangsung', label: 'Sekarang' },
  { key: 'akan-datang', label: 'Nanti' },
  { key: 'selesai', label: 'Selesai' },
];

const STATUS_ORDER: Record<EventStatus, number> = { berlangsung: 0, 'akan-datang': 1, selesai: 2 };

export default function DaftarScreen() {
  const { events, loading, error } = useEvents();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<EventStatus | ''>('');
  const [category, setCategory] = useState<CategoryKey | ''>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (
      events
        .filter(
          (e) =>
            (!category || e.category === category) &&
            (!status || eventStatus(e) === status) &&
            (!q || `${e.name} ${e.locationName} ${e.address}`.toLowerCase().includes(q))
        )
        // Yang sedang berlangsung di atas, yang sudah selesai paling bawah.
        .sort((a, b) => STATUS_ORDER[eventStatus(a)] - STATUS_ORDER[eventStatus(b)])
    );
  }, [events, query, status, category]);

  const selected = events.find((e) => e.id === selectedId) ?? null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Agenda</Text>
        <View style={styles.search}>
          <MagnifyingGlassIcon size={20} color={Palette.muted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Cari acara atau tempat"
            placeholderTextColor={Palette.muted}
            autoCorrect={false}
          />
        </View>
        <SegmentTabs options={STATUSES} value={status} onChange={setStatus} />
      </View>

      <View>
        <CategoryDock value={category} onChange={setCategory} />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <Row event={item} onPress={() => setSelectedId(item.id)} />}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={styles.loader} color={Palette.accent} />
          ) : (
            <EmptyState>{error ?? 'Tidak ada acara yang cocok.'}</EmptyState>
          )
        }
      />

      <EventDetailSheet event={selected} onClose={() => setSelectedId(null)} />
    </SafeAreaView>
  );
}

/** Baris acara: tanggal mulai sebagai penanda utama, warna blok menunjukkan kategori. */
function Row({ event, onPress }: { event: EventItem; onPress: () => void }) {
  const meta = CATEGORIES[event.category];
  const status = eventStatus(event);
  const photo = useEventPhoto(event.id);
  const [day, month] = formatDate(event.startDate).split(' ');
  const done = status === 'selesai';

  const when =
    status === 'berlangsung'
      ? event.startDate === event.endDate
        ? 'Hari ini'
        : `Sampai ${formatDate(event.endDate)}`
      : done
        ? 'Sudah selesai'
        : timeLabel(event);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${event.name}, ${meta.label}, ${formatDate(event.startDate)}`}>
      <View style={[styles.date, { backgroundColor: done ? Palette.soft : meta.bg }]}>
        <Text style={[styles.day, { color: done ? Palette.muted : meta.color }]}>{day}</Text>
        <Text style={[styles.month, { color: done ? Palette.muted : meta.color }]}>{month}</Text>
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {event.name}
        </Text>
        <Text style={styles.rowMeta} numberOfLines={1}>
          {event.locationName}
        </Text>
        <Text style={[styles.rowMeta, status === 'berlangsung' && styles.live]}>{when}</Text>
      </View>
      {photo ? (
        <Image source={{ uri: photo }} style={styles.photo} />
      ) : (
        <EventArt category={event.category} size={64} radius={32} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bg },
  header: { paddingHorizontal: 20, paddingTop: 12, gap: 12 },
  title: { fontFamily: Font.display, fontSize: 24, lineHeight: 32, color: Palette.ink },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: Palette.soft,
  },
  searchInput: { flex: 1, fontFamily: Font.regular, fontSize: 15, color: Palette.ink },
  list: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 32, gap: 18 },
  loader: { marginTop: 40 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  rowPressed: { opacity: 0.6 },
  date: { width: 68, height: 80, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  day: { fontFamily: Font.display, fontSize: 22 },
  month: { fontFamily: Font.medium, fontSize: 12 },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: Font.bold, fontSize: 16, lineHeight: 21, color: Palette.ink },
  rowMeta: { fontFamily: Font.regular, fontSize: 13, color: Palette.inkSoft },
  live: { fontFamily: Font.medium, color: Palette.accent },
  photo: { width: 64, height: 64, borderRadius: 32 },
});
