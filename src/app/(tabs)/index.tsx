import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ROLE_LABEL, useAuth } from '@/lib/auth-context';

const ROLE_DESCRIPTION = {
  guest: 'Anda bisa melihat daftar dan peta event.',
  contributor: 'Anda bisa menambah event dan mengedit atau menghapus event yang Anda tambahkan.',
  admin: 'Anda bisa menambah, mengedit, dan menghapus semua event.',
} as const;

export default function HomeScreen() {
  const { user, role, loading, logout } = useAuth();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heroSection}>
          <ThemedText type="title" style={styles.title}>
            Jelajah Event
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Temukan event yang sedang berlangsung di Daerah Istimewa Yogyakarta.
          </ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="code" style={styles.code}>
            Status
          </ThemedText>
          <ThemedText style={styles.cardTitle}>
            {loading ? 'Memuat...' : `Masuk sebagai ${ROLE_LABEL[role]}`}
          </ThemedText>
          {!loading && <ThemedText style={styles.cardText}>{ROLE_DESCRIPTION[role]}</ThemedText>}

          {user ? (
            <Pressable style={styles.button} onPress={() => logout()}>
              <ThemedText style={styles.buttonText}>Keluar</ThemedText>
            </Pressable>
          ) : (
            <Pressable style={styles.button} onPress={() => router.push('/login')}>
              <ThemedText style={styles.buttonText}>Masuk / Daftar</ThemedText>
            </Pressable>
          )}
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
    width: '100%',
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  title: {
    textAlign: 'center',
    fontSize: 32,
    color: '#1a33a4',
  },
  subtitle: {
    textAlign: 'center',
  },
  code: {
    textTransform: 'uppercase',
  },
  card: {
    alignSelf: 'stretch',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
    backgroundColor: '#65b4fd',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  cardText: {
    fontSize: 14,
  },
  button: {
    marginTop: Spacing.two,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#0275d8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
