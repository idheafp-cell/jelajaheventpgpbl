import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path, Rect } from 'react-native-svg';

import { ArrowRightIcon, MapPinIcon } from '@/components/icons';
import { Polaroid, Spark, Tape, Title } from '@/components/scrapbook';
import { Sticker, type StickerName } from '@/components/stickers';
import { Font, Palette } from '@/constants/jelajah';
import { markWelcomeSeen } from '@/lib/welcome';

// Semua hiasan disusun di kanvas berukuran tetap, lalu diskalakan mengikuti layar.
const CANVAS_W = 320;
const CANVAS_H = 330;

type Slide = { title: string; text: string; art: ReactNode };

const SLIDES: Slide[] = [
  {
    title: 'Acara di Jogja',
    text: 'Kuliner, musik, olahraga, sampai budaya yang sedang berlangsung di Jogja.',
    art: <StoriesArt />,
  },
  {
    title: 'Cari lewat peta',
    text: 'Ketuk titik di peta untuk melihat nama, tanggal, dan tempat acaranya.',
    art: <MapArt />,
  },
  {
    title: 'Tambah acara',
    text: 'Masuk sebagai kontributor untuk menambahkan acara yang kamu tahu.',
    art: <JournalArt />,
  },
];

export default function WelcomeScreen() {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const last = page === SLIDES.length - 1;
  const scale = Math.min(1.15, (width - 40) / CANVAS_W);

  const finish = async () => {
    await markWelcomeSeen();
    router.replace('/');
  };

  const next = () => {
    if (last) {
      finish();
      return;
    }
    scroller.current?.scrollTo({ x: width * (page + 1), animated: true });
    setPage(page + 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <Pressable onPress={finish} style={styles.skip} hitSlop={12}>
        <Text style={styles.skipText}>Lewati</Text>
      </Pressable>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}>
        {SLIDES.map((slide) => (
          <ScrollView key={slide.title} style={{ width }} contentContainerStyle={styles.slide}>
            <View style={{ width: CANVAS_W * scale, height: CANVAS_H * scale, alignSelf: 'center' }}>
              <View style={[styles.canvas, { transform: [{ scale }], left: (CANVAS_W * (scale - 1)) / 2, top: (CANVAS_H * (scale - 1)) / 2 }]}>
                {slide.art}
              </View>
            </View>
            <View style={styles.copy}>
              <Title text={slide.title} />
              <Text style={styles.text}>{slide.text}</Text>
            </View>
          </ScrollView>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, i) => (
            <View key={slide.title} style={[styles.dot, i === page && styles.dotActive]} />
          ))}
        </View>
        <Pressable
          onPress={next}
          style={({ pressed }) => [styles.next, last && styles.nextWide, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={last ? 'Mulai jelajah' : 'Berikutnya'}>
          {last && <Text style={styles.nextText}>Mulai jelajah</Text>}
          <ArrowRightIcon size={22} color={Palette.white} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

type Place = { left: number; top: number };

function Put({ left, top, children }: Place & { children: ReactNode }) {
  return <View style={[styles.put, { left, top }]}>{children}</View>;
}

function StoriesArt() {
  return (
    <>
      <View style={styles.folder} />
      <Put left={158} top={18}>
        <Polaroid category="musik" size={106} rotate={9} />
      </Put>
      <Put left={26} top={52}>
        <Polaroid category="budaya" size={134} rotate={-8} />
      </Put>
      <Put left={160} top={116}>
        <Polaroid category="kuliner" size={120} rotate={5} />
      </Put>
      <Put left={34} top={228}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>Jogja ♡</Text>
        </View>
      </Put>
      <Put left={236} top={248}>
        <Sticker name="bunga" size={66} rotate={14} />
      </Put>
      <Put left={116} top={236}>
        <Sticker name="pesawat" size={56} rotate={-8} />
      </Put>
      <Put left={8} top={8}>
        <Spark color={Palette.accent} size={40} flip />
      </Put>
    </>
  );
}

function MapPlace({ left, top, art, label, color }: Place & { art: StickerName; label: string; color: string }) {
  return (
    <Put left={left} top={top}>
      <View style={styles.place}>
        <Sticker name={art} size={72} />
        <View style={[styles.placeLabel, { backgroundColor: color }]}>
          <MapPinIcon size={12} color={Palette.white} />
          <Text style={styles.placeText}>{label}</Text>
        </View>
      </View>
    </Put>
  );
}

function MapArt() {
  return (
    <>
      <Svg width={CANVAS_W} height={CANVAS_H} viewBox="0 0 320 330">
        <Rect x="6" y="10" width="308" height="310" rx="34" fill="#f4efdc" />
        <Path d="M60 40c40-22 90 6 120 30s90 20 80 80-60 60-100 90-110 30-120-30-20-148 20-170Z" fill="#d6ecc4" />
        <Path d="M214 10c-30 60 20 100-20 160s-10 100-40 150" stroke="#a9d8f0" strokeWidth="16" fill="none" />
        <Path d="M6 120c80 20 130-30 308 10M6 232c90-30 200 40 308 0M90 10c10 90-40 190 10 310" stroke="#fff" strokeWidth="9" fill="none" />
        <Path d="M6 175c100 14 200-20 308 6" stroke="#ffd978" strokeWidth="6" fill="none" />
      </Svg>
      <MapPlace left={34} top={34} art="tugu" label="Tugu" color={Palette.accent} />
      <MapPlace left={212} top={56} art="candi" label="Prambanan" color={Palette.purple} />
      <MapPlace left={56} top={196} art="ramen" label="Wijilan" color="#e59a1f" />
      <MapPlace left={190} top={204} art="vinyl" label="Kotagede" color={Palette.teal} />
      <Put left={128} top={148}>
        <Text style={styles.city}>Jogja</Text>
      </Put>
    </>
  );
}

function JournalArt() {
  return (
    <>
      <View style={styles.notebookBack} />
      <View style={styles.notebook}>
        {Array.from({ length: 7 }, (_, i) => (
          <View key={i} style={[styles.ring, { top: 20 + i * 36 }]} />
        ))}
      </View>
      <Put left={56} top={54}>
        <Polaroid category="olahraga" size={112} rotate={-6} />
      </Put>
      <Put left={96} top={40}>
        <Tape color={Palette.lilac} />
      </Put>
      <Put left={188} top={66}>
        <Text style={styles.noteTitle}>Alun-Alun</Text>
        <Text style={styles.note}>{'Lari pagi\nbareng teman,\nterus sarapan\ngudeg! ♡'}</Text>
      </Put>
      <Put left={58} top={204}>
        <Polaroid category="kuliner" size={78} rotate={5} />
      </Put>
      <Put left={192} top={206}>
        <Sticker name="kamera" size={92} rotate={10} />
      </Put>
      <Put left={248} top={6}>
        <Sticker name="matahari" size={60} rotate={8} />
      </Put>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.bg },
  skip: { alignSelf: 'flex-end', paddingHorizontal: 24, paddingVertical: 12 },
  skipText: { fontFamily: Font.medium, fontSize: 16, color: Palette.ink },
  slide: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, gap: 24 },
  canvas: { position: 'absolute', width: CANVAS_W, height: CANVAS_H },
  copy: { gap: 12, paddingHorizontal: 8 },
  text: { fontFamily: Font.regular, fontSize: 16, lineHeight: 24, color: Palette.inkSoft, maxWidth: 320 },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: 16,
  },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#d9ccc6' },
  dotActive: { backgroundColor: Palette.ink },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 58,
    minWidth: 58,
    borderRadius: 29,
    backgroundColor: Palette.ink,
  },
  nextWide: { paddingHorizontal: 24 },
  nextText: { fontFamily: Font.medium, fontSize: 16, color: Palette.white },
  pressed: { opacity: 0.75 },

  put: { position: 'absolute' },
  folder: {
    position: 'absolute',
    left: 12,
    top: 134,
    width: 288,
    height: 150,
    borderRadius: 26,
    backgroundColor: Palette.pink,
    opacity: 0.55,
  },
  tag: {
    backgroundColor: Palette.lemon,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 4,
    transform: [{ rotate: '-7deg' }],
  },
  tagText: { fontFamily: Font.hand, fontSize: 26, color: Palette.ink },

  place: { alignItems: 'center' },
  placeLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: Palette.white,
  },
  placeText: { fontFamily: Font.bold, fontSize: 12, color: Palette.white },
  city: { fontFamily: Font.bold, fontSize: 26, color: Palette.ink },

  notebookBack: {
    position: 'absolute',
    left: 52,
    top: 18,
    width: 250,
    height: 276,
    borderRadius: 18,
    backgroundColor: Palette.pink,
    transform: [{ rotate: '-5deg' }],
  },
  notebook: {
    position: 'absolute',
    left: 34,
    top: 28,
    width: 270,
    height: 276,
    borderRadius: 18,
    backgroundColor: '#fffaf0',
    boxShadow: '0 8px 20px rgba(80, 45, 35, 0.14)',
  },
  ring: {
    position: 'absolute',
    left: -9,
    width: 22,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#9b918d',
    backgroundColor: Palette.bg,
  },
  noteTitle: { fontFamily: Font.hand, fontSize: 24, color: Palette.accentDark },
  note: { fontFamily: Font.hand, fontSize: 19, lineHeight: 23, color: Palette.ink },
});
