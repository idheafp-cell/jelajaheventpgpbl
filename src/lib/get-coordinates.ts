import { Alert, Platform } from 'react-native';
import * as Location from 'expo-location';

export type CurrentCoordinates = { coords: string; accuracy: string };

/**
 * Mengambil koordinat perangkat saat ini dalam format "lat,long".
 * Mengembalikan null (dan menampilkan alert) jika gagal.
 */
export async function getCurrentCoordinates(): Promise<CurrentCoordinates | null> {
  try {
    // 1. Cek apakah layanan GPS / lokasi aktif di perangkat
    const isServicesEnabled = await Location.hasServicesEnabledAsync();
    if (!isServicesEnabled) {
      const message = 'Silakan aktifkan GPS / layanan lokasi di pengaturan perangkat Anda untuk melanjutkan.';
      if (Platform.OS === 'android') {
        try {
          await Location.enableNetworkProviderAsync();
        } catch {
          Alert.alert('Layanan Lokasi Nonaktif', message);
          return null;
        }
      } else {
        Alert.alert('Layanan Lokasi Nonaktif', message);
        return null;
      }
    }

    // 2. Minta izin akses lokasi foreground
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin Ditolak', 'Aplikasi memerlukan izin untuk mengakses lokasi perangkat.');
      return null;
    }

    // 3. Ambil posisi saat ini (fallback ke posisi terakhir jika timeout)
    let currentLocation: Location.LocationObject | null = null;
    try {
      currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
    } catch (posError) {
      console.warn('Gagal mendapatkan posisi realtime, mencoba posisi terakhir:', posError);
      currentLocation = await Location.getLastKnownPositionAsync({});
    }

    if (!currentLocation) {
      Alert.alert(
        'Gagal Mendapatkan Lokasi',
        'Tidak dapat menentukan lokasi saat ini. Pastikan GPS aktif dan coba beberapa saat lagi.'
      );
      return null;
    }

    const accuracy = currentLocation.coords.accuracy;
    return {
      coords: `${currentLocation.coords.latitude},${currentLocation.coords.longitude}`,
      accuracy: accuracy != null ? `${accuracy.toFixed(1)} m` : '-',
    };
  } catch (error: any) {
    console.error('Error saat mengambil koordinat:', error);
    Alert.alert('Error Lokasi', error?.message || 'Terjadi kesalahan saat mengambil koordinat lokasi.');
    return null;
  }
}
