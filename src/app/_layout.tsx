import { Caveat_700Bold } from '@expo-google-fonts/caveat/700Bold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { Unbounded_700Bold } from '@expo-google-fonts/unbounded/700Bold';
import { useFonts } from 'expo-font';
import { DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Palette } from '@/constants/jelajah';
import { AuthProvider } from '@/lib/auth-context';


SplashScreen.preventAutoHideAsync();


export const unstable_settings = {
 anchor: '(tabs)',
};

// Jelajah Event memakai satu tema terang.
const JelajahTheme = {
 ...DefaultTheme,
 colors: {
   ...DefaultTheme.colors,
   primary: Palette.accent,
   background: Palette.bg,
   card: Palette.bg,
   text: Palette.ink,
   border: Palette.line,
 },
};


export default function RootLayout() {
 const [fontsLoaded, fontError] = useFonts({
   PlusJakartaSans_400Regular,
   PlusJakartaSans_600SemiBold,
   PlusJakartaSans_800ExtraBold,
   Unbounded_700Bold,
   Caveat_700Bold,
 });

 // Splash tetap tampil sampai huruf siap; jika gagal, aplikasi jalan dengan huruf bawaan.
 if (!fontsLoaded && !fontError) return null;

 return (
   <ThemeProvider value={JelajahTheme}>
     <AuthProvider>
       <AnimatedSplashOverlay />
       <Stack>
         <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
         <Stack.Screen name="welcome" options={{ headerShown: false, animation: 'fade' }} />
         <Stack.Screen name="login" options={{ presentation: 'modal', title: 'Masuk' }} />
         <Stack.Screen name="event/[id]" options={{ title: 'Edit Event' }} />
       </Stack>
     </AuthProvider>
   </ThemeProvider>
 );
}
