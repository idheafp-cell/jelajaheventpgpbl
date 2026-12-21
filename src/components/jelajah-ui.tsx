import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { ref, remove } from 'firebase/database';

import { CategoryDock } from '@/components/filter-tabs';
import { CalendarBlankIcon, CategoryIcon } from '@/components/icons';

import { CATEGORIES, Palette, type CategoryKey, Font } from '@/constants/jelajah';
import { saveEventPhoto } from '@/lib/event-photos';
import { db } from '@/lib/firebase';
import {
  EMPTY_FILTER,
  eventStatus,
  validateFilter,
  type EventFilter,
  type EventItem,
  type EventStatus,
} from '@/lib/events';

// ---------- Tombol ----------

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'dark' | 'ghost' | 'light';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = 'primary', disabled, loading, style }: ButtonProps) {
  const palette = {
    primary: { bg: Palette.ink, fg: Palette.white, border: Palette.ink },
    dark: { bg: Palette.accentDark, fg: Palette.white, border: Palette.accentDark },
    light: { bg: Palette.white, fg: Palette.ink, border: Palette.white },
    ghost: { bg: 'transparent', fg: Palette.ink, border: Palette.line },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg, borderColor: palette.border },
        (pressed || disabled) && { opacity: 0.7 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <Text style={[styles.buttonText, { color: palette.fg }]}>{title}</Text>
      )}
    </Pressable>
  );
}

// ---------- Badge ----------

export function CategoryBadge({ category }: { category: CategoryKey }) {
  const meta = CATEGORIES[category];
  return (
    <View style={[styles.badge, styles.iconRow, { backgroundColor: meta.bg }]}>
      <CategoryIcon category={category} size={14} color={meta.color} />
      <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

export const STATUS_LABEL: Record<EventStatus, { label: string; color: string }> = {
  berlangsung: { label: 'Sedang berlangsung', color: Palette.teal },
  'akan-datang': { label: 'Akan datang', color: Palette.accent },
  selesai: { label: 'Selesai', color: Palette.muted },
};

export function StatusBadge({ event }: { event: EventItem }) {
  const s = STATUS_LABEL[eventStatus(event)];
  return (
    <View style={[styles.badge, { backgroundColor: Palette.white, borderWidth: 1, borderColor: s.color }]}>
      <Text style={[styles.badgeText, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

// ---------- Hapus event ----------

export function confirmDeleteEvent(event: Pick<EventItem, 'id' | 'name'>) {
  Alert.alert('Hapus Event', `Hapus event "${event.name}"?`, [
    { text: 'Batal', style: 'cancel' },
    {
      text: 'Hapus',
      style: 'destructive',
      onPress: () => {
        saveEventPhoto(event.id, null)
          // Foto yang gagal dihapus tidak boleh menggagalkan penghapusan acara.
          .catch((e) => console.warn('Foto tidak terhapus', e))
          .then(() => remove(ref(db, `events/${event.id}`)))
          .catch((e) => {
          console.error(e);
          Alert.alert('Gagal', 'Anda tidak punya izin untuk menghapus event ini.');
        });
      },
    },
  ]);
}

// ---------- Filter kategori + rentang tanggal ----------

type FilterBarProps = {
  value: EventFilter;
  onChange: (filter: EventFilter) => void;
  /** sembunyikan input tanggal di balik tombol (untuk layar peta yang sempit) */
  collapsibleDates?: boolean;
};

export function EventFilterBar({ value, onChange, collapsibleDates }: FilterBarProps) {
  const [from, setFrom] = useState(value.dateFrom);
  const [to, setTo] = useState(value.dateTo);
  const [error, setError] = useState<string | null>(null);
  const [showDates, setShowDates] = useState(!collapsibleDates || !!value.dateFrom);

  const hasRange = !!value.dateFrom || !!value.dateTo;

  const applyDates = () => {
    const next = { ...value, dateFrom: from.trim(), dateTo: to.trim() };
    const message = validateFilter(next);
    setError(message);
    if (!message) onChange(next);
  };

  const resetDates = () => {
    setFrom('');
    setTo('');
    setError(null);
    onChange({ ...value, dateFrom: '', dateTo: '' });
  };

  return (
    <View>
      <CategoryDock
        value={value.category}
        onChange={(category) => onChange({ ...value, category })}
        trailing={
          collapsibleDates && (
            <Pressable
              onPress={() => setShowDates((s) => !s)}
              style={[styles.dateToggle, (hasRange || showDates) && styles.dateToggleActive]}
              accessibilityRole="button"
              accessibilityLabel="Filter tanggal">
              <CalendarBlankIcon size={22} color={hasRange || showDates ? Palette.white : Palette.ink} />
            </Pressable>
          )
        }
      />

      {showDates && (
        <View style={styles.dateBox}>
          <View style={styles.dateRow}>
            <View style={styles.dateField}>
              <Text style={styles.dateLabel}>Dari</Text>
              <TextInput
                style={styles.dateInput}
                value={from}
                onChangeText={setFrom}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#9aa5a5"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <View style={styles.dateField}>
              <Text style={styles.dateLabel}>Sampai</Text>
              <TextInput
                style={styles.dateInput}
                value={to}
                onChangeText={setTo}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#9aa5a5"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>
          <View style={styles.dateActions}>
            <Button title="Terapkan" variant="dark" onPress={applyDates} style={styles.smallButton} />
            {(hasRange || from || to) && (
              <Button title="Reset" variant="ghost" onPress={resetDates} style={styles.smallButton} />
            )}
          </View>
          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
      )}
    </View>
  );
}

export { EMPTY_FILTER };

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  button: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontFamily: Font.bold, fontSize: 15 },
  smallButton: { minHeight: 38, paddingHorizontal: 16 },

  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontFamily: Font.bold },

  dateToggle: { width: 48, height: 48, borderRadius: 16, backgroundColor: Palette.soft, alignItems: 'center', justifyContent: 'center' },
  dateToggleActive: { backgroundColor: Palette.ink },

  dateBox: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  dateRow: { flexDirection: 'row', gap: 10 },
  dateField: { flex: 1, gap: 4 },
  dateLabel: { fontSize: 12, fontFamily: Font.bold, color: Palette.inkSoft },
  dateInput: {
    height: 42,
    borderWidth: 1,
    borderColor: Palette.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: Palette.white,
    color: Palette.ink,
  },
  dateActions: { flexDirection: 'row', gap: 8 },
  errorText: { color: Palette.danger, fontFamily: Font.regular, fontSize: 13 },

  empty: { padding: 28, alignItems: 'center' },
  emptyText: { color: Palette.inkSoft, textAlign: 'center' },
});
