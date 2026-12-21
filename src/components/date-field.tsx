// Kolom tanggal: ketuk untuk membuka kalender, jadi tidak perlu mengetik YYYY-MM-DD.

import { Pressable, StyleSheet, Text } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { CalendarBlankIcon } from '@/components/icons';
import { Font, Palette } from '@/constants/jelajah';
import { dateToISO, formatDate, isISODate, isoToDate } from '@/lib/events';

type Props = {
  /** YYYY-MM-DD, atau string kosong jika belum dipilih */
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  /** tanggal paling awal yang boleh dipilih (YYYY-MM-DD) */
  minimumDate?: string;
  height?: number;
};

export function DateField({ value, onChange, placeholder = 'Pilih tanggal', minimumDate, height = 44 }: Props) {
  const filled = isISODate(value);

  const open = () => {
    DateTimePickerAndroid.open({
      value: filled ? isoToDate(value) : new Date(),
      mode: 'date',
      minimumDate: minimumDate && isISODate(minimumDate) ? isoToDate(minimumDate) : undefined,
      onChange: (event, date) => {
        if (event.type === 'set' && date) onChange(dateToISO(date));
      },
    });
  };

  return (
    <Pressable
      onPress={open}
      style={({ pressed }) => [styles.field, { minHeight: height }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={filled ? `Tanggal ${formatDate(value)}, ketuk untuk mengubah` : placeholder}>
      <Text style={[styles.text, !filled && styles.placeholder]} numberOfLines={1}>
        {filled ? formatDate(value) : placeholder}
      </Text>
      <CalendarBlankIcon size={18} color={Palette.inkSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 1,
    borderColor: Palette.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: Palette.white,
  },
  pressed: { opacity: 0.7 },
  text: { flex: 1, fontFamily: Font.medium, fontSize: 14, color: Palette.ink },
  placeholder: { fontFamily: Font.regular, color: '#9aa5a5' },
});
