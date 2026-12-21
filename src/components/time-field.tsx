// Kolom jam (opsional): ketuk untuk membuka pemilih jam, ikon silang untuk mengosongkan.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { ClockIcon, XMarkIcon } from '@/components/icons';
import { Font, Palette } from '@/constants/jelajah';
import { dateToTime, isTime } from '@/lib/events';

type Props = {
  /** HH:mm, atau string kosong jika waktu belum ditentukan */
  value: string;
  onChange: (time: string) => void;
  placeholder?: string;
};

export function TimeField({ value, onChange, placeholder = 'Pilih jam (opsional)' }: Props) {
  const filled = isTime(value);

  const open = () => {
    const initial = new Date();
    if (filled) {
      const [h, m] = value.split(':').map(Number);
      initial.setHours(h, m, 0, 0);
    }
    DateTimePickerAndroid.open({
      value: initial,
      mode: 'time',
      is24Hour: true,
      onChange: (event, date) => {
        if (event.type === 'set' && date) onChange(dateToTime(date));
      },
    });
  };

  return (
    <View style={styles.field}>
      <Pressable
        onPress={open}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={filled ? `Jam ${value}, ketuk untuk mengubah` : placeholder}>
        <ClockIcon size={18} color={Palette.inkSoft} />
        <Text style={[styles.text, !filled && styles.placeholder]} numberOfLines={1}>
          {filled ? `${value} WIB` : placeholder}
        </Text>
      </Pressable>
      {filled && (
        <Pressable onPress={() => onChange('')} hitSlop={10} style={styles.clear} accessibilityRole="button" accessibilityLabel="Kosongkan jam">
          <XMarkIcon size={18} color={Palette.inkSoft} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    borderWidth: 1,
    borderColor: Palette.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: Palette.white,
    gap: 8,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  pressed: { opacity: 0.7 },
  clear: { padding: 4 },
  text: { flex: 1, fontFamily: Font.medium, fontSize: 14, color: Palette.ink },
  placeholder: { fontFamily: Font.regular, color: '#9aa5a5' },
});
