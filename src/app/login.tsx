import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, router } from 'expo-router';

import { Button } from '@/components/jelajah-ui';
import { Palette, Font } from '@/constants/jelajah';
import { useAuth } from '@/lib/auth-context';

function messageFor(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak sesuai.';
    case 'auth/email-already-in-use':
      return 'Email sudah terdaftar. Silakan masuk.';
    case 'auth/weak-password':
      return 'Kata sandi minimal 6 karakter.';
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
      Alert.alert('Data belum lengkap', 'Isi email dan kata sandi terlebih dahulu.');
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
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: mode === 'login' ? 'Masuk' : 'Daftar' }} />

      <Text style={styles.title}>{mode === 'login' ? 'Masuk ke akunmu' : 'Buat akun kontributor'}</Text>
      <Text style={styles.note}>Dengan akun, kamu bisa menambah acara dan mengubah acara buatanmu.</Text>

      {user ? <Text style={styles.note}>Anda sudah masuk sebagai {user.email}.</Text> : null}

      <Text style={styles.label}>Alamat email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="nama@email.com"
        placeholderTextColor="#9aa5a5"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        editable={!busy}
      />

      <Text style={styles.label}>Kata sandi</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Minimal 6 karakter"
        placeholderTextColor="#9aa5a5"
        secureTextEntry
        editable={!busy}
      />

      <Button
        title={mode === 'login' ? 'Masuk' : 'Daftar sebagai kontributor'}
        onPress={submit}
        loading={busy}
        style={styles.submit}
      />
      <Link onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
      </Link>
      <Link onPress={() => router.replace('/')}>Lanjut sebagai tamu</Link>
      <Link onPress={() => router.replace('/welcome')}>Lihat perkenalan lagi</Link>
    </ScrollView>
  );
}

function Link({ onPress, children }: { onPress: () => void; children: string }) {
  return (
    <Pressable onPress={onPress} style={styles.link} accessibilityRole="button">
      <Text style={styles.linkText}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Palette.bg },
  content: { padding: 20, gap: 8, paddingBottom: 40 },
  title: { fontFamily: Font.display, fontSize: 22, lineHeight: 30, color: Palette.ink },
  note: { fontFamily: Font.regular, color: Palette.inkSoft, marginBottom: 8 },
  label: { fontSize: 13, fontFamily: Font.bold, color: Palette.inkSoft, marginTop: 6 },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: Palette.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: Palette.white,
    color: Palette.ink,
  },
  submit: { marginTop: 14 },
  link: { alignSelf: 'center', padding: 10 },
  linkText: { color: Palette.accentDark, fontFamily: Font.medium },
});
