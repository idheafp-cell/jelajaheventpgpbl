import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Stack, router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/lib/auth-context';

function messageFor(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau password salah.';
    case 'auth/email-already-in-use':
      return 'Email sudah terdaftar. Silakan masuk.';
    case 'auth/weak-password':
      return 'Password minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/network-request-failed':
      return 'Tidak ada koneksi internet.';
    case 'auth/operation-not-allowed':
      return 'Login email/password belum diaktifkan di Firebase Console.';
    default:
      return 'Terjadi kesalahan, coba lagi.';
  }
}

export default function LoginScreen() {
  const { login, register, user } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Data belum lengkap', 'Isi email dan password terlebih dahulu.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(email.trim(), password);
      }
      router.replace('/');
    } catch (e: any) {
      Alert.alert('Gagal', messageFor(e?.code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: mode === 'login' ? 'Masuk' : 'Daftar' }} />

      {user ? (
        <ThemedText style={styles.note}>Anda sudah masuk sebagai {user.email}.</ThemedText>
      ) : null}

      <ThemedText style={styles.label}>Email</ThemedText>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="nama@contoh.com"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        editable={!busy}
      />

      <ThemedText style={styles.label}>Password</ThemedText>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 6 karakter"
        secureTextEntry
        editable={!busy}
      />

      {busy ? (
        <ActivityIndicator style={styles.button} />
      ) : (
        <Pressable style={styles.button} onPress={submit}>
          <ThemedText style={styles.buttonText}>
            {mode === 'login' ? 'Masuk' : 'Daftar sebagai Kontributor'}
          </ThemedText>
        </Pressable>
      )}

      <Pressable
        style={styles.link}
        onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
        <ThemedText style={styles.linkText}>
          {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
        </ThemedText>
      </Pressable>

      <Pressable style={styles.link} onPress={() => router.replace('/')}>
        <ThemedText style={styles.linkText}>Lanjut sebagai tamu</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 8,
  },
  note: {
    marginBottom: 12,
  },
  label: {
    fontWeight: '600',
    marginTop: 8,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#9aa5b1',
    borderRadius: 8,
    paddingHorizontal: 12,
    color: '#000000',
    backgroundColor: '#ffffff',
  },
  button: {
    marginTop: 20,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#0275d8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  link: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  linkText: {
    color: '#0275d8',
  },
});
