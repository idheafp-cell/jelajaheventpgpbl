// Tab filter: "dok" kategori yang melebar saat dipilih, dan segmen dengan pil yang meluncur.
// Gerakannya halus tanpa pantulan.

import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, LinearTransition, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { CategoryIcon, SquaresFourIcon } from '@/components/icons';
import { CATEGORIES, CATEGORY_KEYS, Font, Palette, type CategoryKey } from '@/constants/jelajah';

const DURATION = 180;

type DockProps = {
  value: CategoryKey | '';
  onChange: (value: CategoryKey | '') => void;
  /** tampilkan pilihan "Semua" (tidak dipakai di form tambah) */
  includeAll?: boolean;
  /** tombol tambahan di ujung kanan, mis. filter tanggal */
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function CategoryDock({ value, onChange, includeAll = true, trailing, style }: DockProps) {
  const keys: (CategoryKey | '')[] = includeAll ? ['', ...CATEGORY_KEYS] : CATEGORY_KEYS;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.dock, style]}>
      {keys.map((key) => {
        const active = value === key;
        const label = key ? CATEGORIES[key].label : 'Semua';
        const color = key ? CATEGORIES[key].color : Palette.ink;
        const iconColor = active ? Palette.white : color;
        return (
          <Animated.View key={key || 'semua'} layout={LinearTransition.duration(DURATION)}>
            <Pressable
              onPress={() => onChange(key)}
              style={({ pressed }) => [
                styles.item,
                { backgroundColor: active ? color : key ? CATEGORIES[key].bg : Palette.soft },
                active && styles.itemActive,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}>
              {key ? (
                <CategoryIcon category={key} size={22} color={iconColor} />
              ) : (
                <SquaresFourIcon size={22} color={iconColor} />
              )}
              {active && (
                <Animated.Text entering={FadeIn.duration(DURATION)} style={styles.label}>
                  {label}
                </Animated.Text>
              )}
            </Pressable>
          </Animated.View>
        );
      })}
      {trailing && <Animated.View layout={LinearTransition.duration(DURATION)}>{trailing}</Animated.View>}
    </ScrollView>
  );
}

type SegmentProps<T extends string> = {
  options: { key: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** untuk dipakai di atas foto/latar gelap */
  onDark?: boolean;
};

export function SegmentTabs<T extends string>({ options, value, onChange, onDark }: SegmentProps<T>) {
  const [width, setWidth] = useState(0);
  const itemWidth = width / options.length;
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const x = useSharedValue(0);

  useEffect(() => {
    x.set(withTiming(index * itemWidth, { duration: DURATION }));
  }, [index, itemWidth, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View style={[styles.track, onDark && styles.trackDark]}>
      <View style={styles.row} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Animated.View style={[styles.thumb, onDark && styles.thumbDark, { width: itemWidth }, thumb]} />
        )}
        {options.map((o) => {
          const active = o.key === value;
          return (
            <Pressable
              key={o.key || 'semua'}
              onPress={() => onChange(o.key)}
              style={styles.segment}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}>
              <Text
                numberOfLines={1}
                style={[
                  styles.segmentText,
                  onDark && styles.segmentTextDark,
                  active && (onDark ? styles.segmentActiveOnDark : styles.segmentActive),
                ]}>
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { gap: 10, paddingHorizontal: 20, paddingVertical: 10, alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, minWidth: 48, borderRadius: 24 },
  itemActive: { paddingHorizontal: 18 },
  pressed: { opacity: 0.7 },
  label: { fontFamily: Font.bold, fontSize: 14, color: Palette.white },

  track: { backgroundColor: Palette.soft, borderRadius: 22, padding: 4 },
  trackDark: { backgroundColor: 'rgba(10, 8, 30, 0.45)' },
  row: { flexDirection: 'row' },
  thumb: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: 18, backgroundColor: Palette.ink },
  thumbDark: { backgroundColor: Palette.white },
  segment: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentText: { fontFamily: Font.medium, fontSize: 13, color: Palette.inkSoft },
  segmentTextDark: { color: Palette.white },
  segmentActive: { color: Palette.white },
  segmentActiveOnDark: { color: Palette.ink },
});
