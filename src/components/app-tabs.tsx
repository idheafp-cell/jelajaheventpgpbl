import { NativeTabs } from 'expo-router/native-tabs';

import { Palette } from '@/constants/jelajah';
import { useAuth } from '@/lib/auth-context';

export default function AppTabs() {
  const { user } = useAuth();

  return (
    <NativeTabs
      backgroundColor={Palette.paper}
      indicatorColor={Palette.line}
      iconColor={{ default: Palette.muted, selected: Palette.accent }}
      labelStyle={{ default: { color: Palette.muted }, selected: { color: Palette.accent } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Beranda</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/fa-house.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="peta">
        <NativeTabs.Trigger.Label>Peta</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/fa-map.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="daftar">
        <NativeTabs.Trigger.Label>Daftar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/fa-list.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      {/* Tab tambah hanya untuk yang sudah login (kontributor & admin) */}
      <NativeTabs.Trigger name="tambah" hidden={!user}>
        <NativeTabs.Trigger.Label>Tambah</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/fa-plus.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
