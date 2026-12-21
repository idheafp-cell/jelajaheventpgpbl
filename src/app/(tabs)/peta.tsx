import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { PlusIcon } from '@/components/icons';
import { EventDetailSheet } from '@/components/jelajah-native';
import { EMPTY_FILTER, EventFilterBar, STATUS_LABEL } from '@/components/jelajah-ui';
import { OsmMap } from '@/components/osm-map';
import { CATEGORIES, Palette, Font } from '@/constants/jelajah';
import { useAuth } from '@/lib/auth-context';
import { applyFilter, dateRangeLabel, eventStatus, timeLabel, useEvents, type EventFilter } from '@/lib/events';

export default function PetaScreen() {
  const { user } = useAuth();
  const { events, loading, error } = useEvents();
  const { focus, t } = useLocalSearchParams<{ focus?: string; t?: string }>();
  const [filter, setFilter] = useState<EventFilter>(EMPTY_FILTER);
  const [detailId, setDetailId] = useState<string | null>(null);

  const filtered = useMemo(() => applyFilter(events, filter), [events, filter]);
  const detail = events.find((e) => e.id === detailId) ?? null;

  const markers = useMemo(
    () =>
      filtered.map((e) => ({
        id: e.id,
        latitude: e.latitude,
        longitude: e.longitude,
        color: CATEGORIES[e.category].color,
        category: CATEGORIES[e.category].label,
        name: e.name,
        when: `${dateRangeLabel(e)} · ${timeLabel(e)}`,
        where: e.locationName,
        status: STATUS_LABEL[eventStatus(e)].label,
      })),
    [filtered]
  );

  // "Lihat di peta" dari halaman lain: hapus filter supaya titiknya pasti terlihat.
  useEffect(() => {
    if (focus) setFilter(EMPTY_FILTER);
  }, [focus, t]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Peta</Text>
        <Text style={styles.count}>{loading ? 'Memuat...' : `${filtered.length} titik`}</Text>
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      <EventFilterBar value={filter} onChange={setFilter} collapsibleDates />

      <View style={styles.mapWrap}>
        <OsmMap
          markers={markers}
          focus={focus ? { id: focus, nonce: t } : undefined}
          onDetail={setDetailId}
        />
        {user && (
          <Pressable style={styles.fab} onPress={() => router.push('/tambah')}>
            <PlusIcon size={26} color={Palette.white} />
          </Pressable>
        )}
      </View>

      <EventDetailSheet event={detail} onClose={() => setDetailId(null)} showMapButton={false} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  title: { fontFamily: Font.display, fontSize: 22, lineHeight: 30, color: Palette.ink },
  count: { color: Palette.inkSoft, fontFamily: Font.medium, paddingBottom: 4 },
  error: { paddingHorizontal: 20, color: Palette.danger, fontFamily: Font.regular, fontSize: 12 },
  mapWrap: { flex: 1, overflow: 'hidden' },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 36,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
});
