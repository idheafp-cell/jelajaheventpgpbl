// Ikon Font Awesome 6 (gaya solid). Semua ikon aplikasi lewat berkas ini.

import { FontAwesome6, type FontAwesome6SolidIconName } from '@react-native-vector-icons/fontawesome6';

import type { CategoryKey } from '@/constants/jelajah';

type IconProps = { size: number; color: string };

function solid(name: FontAwesome6SolidIconName) {
  return function Icon({ size, color }: IconProps) {
    // Glyph Font Awesome mengisi penuh kotaknya, jadi dikecilkan sedikit agar seimbang.
    return <FontAwesome6 name={name} iconStyle="solid" size={Math.round(size * 0.85)} color={color} />;
  };
}

export const ArrowRightIcon = solid('arrow-right');
export const CalendarBlankIcon = solid('calendar');
export const InfoIcon = solid('circle-info');
export const MagnifyingGlassIcon = solid('magnifying-glass');
export const MapPinIcon = solid('location-dot');
export const MapTrifoldIcon = solid('map');
export const PencilSimpleIcon = solid('pen');
export const PlusIcon = solid('plus');
export const ShareNetworkIcon = solid('share-nodes');
export const ClockIcon = solid('clock');
export const XMarkIcon = solid('xmark');
export const SquaresFourIcon = solid('table-cells-large');

const CATEGORY_ICONS = {
  kuliner: solid('utensils'),
  musik: solid('music'),
  olahraga: solid('person-running'),
  budaya: solid('masks-theater'),
};

export function CategoryIcon({ category, size, color }: IconProps & { category: CategoryKey }) {
  const Icon = CATEGORY_ICONS[category];
  return <Icon size={size} color={color} />;
}
