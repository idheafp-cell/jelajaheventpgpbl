import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';

import {
  CalendarBlankIcon,
  CategoryIcon,
  InfoIcon,
  MapPinIcon,
  MapTrifoldIcon,
  PencilSimpleIcon,
  ShareNetworkIcon,
} from '@/components/icons';
import { SegmentTabs } from '@/components/filter-tabs';
import { CATEGORY_STICKER } from '@/components/scrapbook';
import { Sticker } from '@/components/stickers';
import { EventDetailSheet } from '@/components/jelajah-native';
import { CATEGORIES, Font, Palette } from '@/constants/jelajah';
import { ROLE_LABEL, canEditEvent, useAuth } from '@/lib/auth-context';
import { useEventPhoto } from '@/lib/event-photos';
import { dateRangeLabel, eventStatus, formatDate, timeLabel, useEvents, type EventItem } from '@/lib/events';

type FeedTab = 'berlangsung' | 'akan-datang';

const TABS: { key: FeedTab; label: string }[] = [
  { key: 'berlangsung', label: 'Berlangsung' },
  { key: 'akan-datang', label: 'Akan datang' },
];

export default function BerandaScreen() {
  const { user, role, logout } = useAuth();
  const { events, loading } = useEvents();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<FeedTab>('berlangsung');
  const [height, setHeight] = useState(0);
  const [selected, setSelected] = useState<EventItem | null>(null);

  const [focused, setFocused] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Hanya halaman yang terlihat penuh yang memutar video.
  const onViewable = useRef(({ viewableItems }: { viewableItems: { item: EventItem }[] }) => {
    setActiveId(viewableItems[0]?.item.id ?? null);
  }).current;
  const viewability = useRef({ itemVisiblePercentThreshold: 80 }).current;

  // Ikon status bar dibuat terang hanya selama feed ini tampil.
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, [])
  );

  const feed = useMemo(() => events.filter((e) => eventStatus(e) === tab), [events, tab]);

  const openAccount = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    Alert.alert(ROLE_LABEL[role], user.email ?? '', [
      { text: 'Tutup', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <View style={styles.screen} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {focused && <StatusBar style="light" />}

      {loading ? (
        <ActivityIndicator style={styles.center} size="large" color={Palette.white} />
      ) : feed.length === 0 ? (
        <Text style={[styles.center, styles.empty]}>
          {tab === 'berlangsung' ? 'Belum ada acara hari ini.' : 'Belum ada jadwal berikutnya.'}
        </Text>
      ) : (
        height > 0 && (
          <FlatList
            key={`${tab}-${height}`}
            data={feed}
            keyExtractor={(item) => item.id}
            pagingEnabled
            decelerationRate="fast"
            onViewableItemsChanged={onViewable}
            viewabilityConfig={viewability}
            showsVerticalScrollIndicator={false}
            getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
            renderItem={({ item }) => (
              <FeedPage
                event={item}
                height={height}
                bottomInset={insets.bottom}
                playing={focused && (activeId ?? feed[0]?.id) === item.id}
                canEdit={canEditEvent(item, user, role)}
                onDetail={() => setSelected(item)}
              />
            )}
          />
        )
      )}

      <View style={[styles.top, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
        <View style={styles.topRow}>
          <View style={styles.tabs}>
            <SegmentTabs options={TABS} value={tab} onChange={setTab} onDark />
          </View>
          <View style={styles.sideRight}>
            <Pressable onPress={openAccount} style={styles.account}>
              <Text style={styles.accountText}>{user ? (user.email ?? '?').charAt(0).toUpperCase() : 'Masuk'}</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <EventDetailSheet event={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

type PageProps = {
  event: EventItem;
  height: number;
  bottomInset: number;
  playing: boolean;
  canEdit: boolean;
  onDetail: () => void;
};

function FeedPage({ event, height, bottomInset, playing, canEdit, onDetail }: PageProps) {
  const meta = CATEGORIES[event.category];
  const photo = useEventPhoto(event.id);
  const { width } = useWindowDimensions();

  const share = () =>
    Share.share({
      message: `${event.name}\n${dateRangeLabel(event)}, ${timeLabel(event)}\n${event.locationName}, ${event.address}\nhttps://www.openstreetmap.org/?mlat=${event.latitude}&mlon=${event.longitude}#map=17/${event.latitude}/${event.longitude}`,
    });

  return (
    <Pressable onPress={onDetail} style={[styles.page, { height, backgroundColor: meta.color }]}>
      {photo ? (
        <Image source={{ uri: photo }} style={styles.media} />
      ) : (
        <>
          <BigDate event={event} />
          <View style={styles.art} pointerEvents="none">
            <Sticker name={CATEGORY_STICKER[event.category]} size={width * 0.62} rotate={-6} />
          </View>
        </>
      )}
      {event.videoUrl !== '' && playing && <VideoLayer uri={event.videoUrl} />}
      {(photo || event.videoUrl !== '') && (
        <>
          <LinearGradient colors={['rgba(10, 8, 30, 0.55)', 'rgba(10, 8, 30, 0)']} style={styles.shadeTop} pointerEvents="none" />
          <LinearGradient
            colors={['rgba(10, 8, 30, 0)', 'rgba(10, 8, 30, 0.7)', 'rgba(10, 8, 30, 0.92)']}
            locations={[0, 0.55, 1]}
            style={styles.shade}
            pointerEvents="none"
          />
        </>
      )}

      <View style={[styles.bottom, { paddingBottom: bottomInset + 14 }]}>
        <View style={styles.info}>
          <View style={styles.category}>
            <CategoryIcon category={event.category} size={16} color={Palette.white} />
            <Text style={styles.categoryText}>{meta.label}</Text>
          </View>
          <Text style={styles.name} numberOfLines={3}>
            {event.name}
          </Text>
          <Text style={styles.description} numberOfLines={2}>
            {event.description}
          </Text>
          <View style={styles.metaRow}>
            <CalendarBlankIcon size={16} color={Palette.white} />
            <Text style={styles.metaText}>
              {dateRangeLabel(event)}, {timeLabel(event)}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <MapPinIcon size={16} color={Palette.white} />
            <Text style={styles.metaText} numberOfLines={1}>
              {event.locationName}
            </Text>
          </View>
        </View>

        <View style={styles.rail}>
          <RailButton
            label="Peta"
            icon={<MapTrifoldIcon size={26} color={Palette.white} />}
            onPress={() => router.push({ pathname: '/peta', params: { focus: event.id, t: String(Date.now()) } })}
          />
          <RailButton label="Detail" icon={<InfoIcon size={26} color={Palette.white} />} onPress={onDetail} />
          <RailButton label="Bagikan" icon={<ShareNetworkIcon size={26} color={Palette.white} />} onPress={share} />
          {canEdit && (
            <RailButton
              label="Edit"
              icon={<PencilSimpleIcon size={26} color={Palette.white} />}
              onPress={() => router.push(`/event/${event.id}`)}
            />
          )}
        </View>
      </View>
    </Pressable>
  );
}

/** Video latar: diputar berulang tanpa suara; foto/tanggal tetap tampil di bawahnya sampai video siap. */
function VideoLayer({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });
  useEffect(() => () => player.pause(), [player]);
  return (
    <VideoView
      player={player}
      style={styles.media}
      contentFit="cover"
      nativeControls={false}
      surfaceType="textureView"
      pointerEvents="none"
    />
  );
}

/** Pengganti foto: tanggal acara ditulis besar. */
function BigDate({ event }: { event: EventItem }) {
  const [startDay, startMonth, year] = formatDate(event.startDate).split(' ');
  const [endDay, endMonth] = formatDate(event.endDate).split(' ');
  const single = event.startDate === event.endDate;
  const sameMonth = event.startDate.slice(0, 7) === event.endDate.slice(0, 7);

  const big = single ? startDay : sameMonth ? `${startDay}–${endDay}` : `${startDay} ${startMonth}`;
  const small = single || sameMonth ? `${startMonth} ${year}` : `sampai ${endDay} ${endMonth}`;

  return (
    <View style={styles.date} pointerEvents="none">
      <Text style={styles.dateBig} numberOfLines={1} adjustsFontSizeToFit>
        {big}
      </Text>
      <Text style={styles.dateSmall}>{small}</Text>
    </View>
  );
}

function RailButton({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.railItem} accessibilityLabel={label}>
      <View style={styles.railCircle}>{icon}</View>
      <Text style={styles.railLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Palette.ink },
  center: { marginTop: '60%', alignSelf: 'center' },
  empty: { color: Palette.white, fontFamily: Font.regular, fontSize: 16 },

  top: { position: 'absolute', top: 0, left: 0, right: 0, gap: 10 },
  topRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10 },
  sideRight: { alignItems: 'flex-end' },
  tabs: { flex: 1 },
  account: {
    height: 44,
    minWidth: 44,
    borderRadius: 22,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(10, 8, 30, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountText: { color: Palette.white, fontFamily: Font.bold, fontSize: 13 },

  page: { justifyContent: 'flex-end', overflow: 'hidden' },
  media: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  // Gradasi supaya teks tetap terbaca di atas foto.
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '65%' },
  shadeTop: { position: 'absolute', left: 0, right: 0, top: 0, height: 140 },
  art: { position: 'absolute', right: 8, top: '40%' },
  date: { position: 'absolute', top: '22%', left: 18, right: 18 },
  dateBig: { color: Palette.white, fontFamily: Font.display, fontSize: 76, lineHeight: 96 },
  dateSmall: { color: Palette.white, fontFamily: Font.medium, fontSize: 24 },

  bottom: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 18, gap: 12 },
  info: { flex: 1, gap: 6 },
  category: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  categoryText: { color: Palette.white, fontSize: 13, fontFamily: Font.bold },
  name: { color: Palette.white, fontSize: 24, fontFamily: Font.display, lineHeight: 32 },
  description: { color: Palette.white, fontFamily: Font.regular, fontSize: 15, lineHeight: 21 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: Palette.white, fontSize: 13, fontFamily: Font.medium, flexShrink: 1 },

  rail: { alignItems: 'center', gap: 16 },
  railItem: { alignItems: 'center', gap: 4 },
  railCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  railLabel: { color: Palette.white, fontSize: 11, fontFamily: Font.medium },
});
