// Mengingat apakah layar sambutan sudah pernah dilihat di perangkat ini.

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'welcome-seen';

export async function hasSeenWelcome(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(KEY)) === '1';
  } catch {
    return true; // jangan sampai pengguna tertahan di layar sambutan
  }
}

export async function markWelcomeSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, '1');
  } catch (e) {
    console.warn('Status sambutan tidak tersimpan', e);
  }
}
