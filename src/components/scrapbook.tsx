// Potongan hiasan bergaya jurnal: polaroid, selotip, coretan, dan judul beraksen.

import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Sticker, type StickerName } from '@/components/stickers';
import { Font, Palette, type CategoryKey } from '@/constants/jelajah';

export const CATEGORY_STICKER: Record<CategoryKey, StickerName> = {
  kuliner: 'ramen',
  musik: 'vinyl',
  olahraga: 'sepatu',
  budaya: 'candi',
};

const SCENE: Record<CategoryKey, { sky: string; hill: string; ground: string }> = {
  kuliner: { sky: '#ffd9a8', hill: '#f4a876', ground: '#e07f5c' },
  musik: { sky: '#cdbcf2', hill: '#9d83d6', ground: '#6f54a8' },
  olahraga: { sky: '#bfe6f5', hill: '#9fd07f', ground: '#6aae52' },
  budaya: { sky: '#aedcf7', hill: '#8fc6a2', ground: '#5c9c7c' },
};

/** "Foto" acara berupa ilustrasi pemandangan dengan ikon kategorinya. */
export function EventArt({ category, size, radius = 4 }: { category: CategoryKey; size: number; radius?: number }) {
  const scene = SCENE[category];
  return (
    <View style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden' }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Rect width="100" height="100" fill={scene.sky} />
        <Circle cx="78" cy="22" r="10" fill="#fff3b8" />
        <Path d="M10 24c2-8 14-8 16 0 8-1 9 8 2 8H10c-6 0-6-8 0-8Z" fill="#fff" opacity="0.8" />
        <Path d="M0 70c20-18 34-16 52-2 16-14 32-16 48-4v36H0Z" fill={scene.hill} />
        <Path d="M0 84c30-10 66-10 100 0v16H0Z" fill={scene.ground} />
      </Svg>
      <View style={styles.artSticker}>
        <Sticker name={CATEGORY_STICKER[category]} size={size * 0.68} />
      </View>
    </View>
  );
}

type PolaroidProps = {
  category: CategoryKey;
  size: number;
  rotate?: number;
  caption?: string;
  style?: StyleProp<ViewStyle>;
};

export function Polaroid({ category, size, rotate = 0, caption, style }: PolaroidProps) {
  const border = Math.max(4, size * 0.05);
  return (
    <View style={[styles.polaroid, { padding: border, transform: [{ rotate: `${rotate}deg` }] }, style]}>
      <EventArt category={category} size={size} />
      {caption ? (
        <Text style={[styles.caption, { width: size, fontSize: Math.max(14, size * 0.1) }]} numberOfLines={1}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

export function Tape({ color = Palette.lemon, style }: { color?: string; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.tape, { backgroundColor: color }, style]} />;
}

/** Tiga garis pendek seperti coretan spidol. */
export function Spark({ color = Palette.mustard, size = 34, flip }: { color?: string; size?: number; flip?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 34 34" style={flip && { transform: [{ scaleX: -1 }] }}>
      <Path d="M6 14 10 3M14 20 28 10M16 29l15-2" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
    </Svg>
  );
}

type TitleProps = {
  text: string;
  size?: number;
  style?: StyleProp<TextStyle>;
};

export function Title({ text, size = 28, style }: TitleProps) {
  return <Text style={[styles.title, { fontSize: size, lineHeight: size * 1.35 }, style]}>{text}</Text>;
}

const styles = StyleSheet.create({
  artSticker: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 },
  polaroid: {
    backgroundColor: Palette.white,
    borderRadius: 8,
    boxShadow: '0 6px 14px rgba(80, 45, 35, 0.18)',
  },
  caption: { fontFamily: Font.hand, color: Palette.ink, textAlign: 'center', marginTop: 4 },
  tape: { width: 72, height: 22, opacity: 0.85, borderRadius: 2 },
  title: { fontFamily: Font.display, color: Palette.ink },
});
