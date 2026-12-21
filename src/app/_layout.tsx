import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider } from '@/lib/auth-context';


SplashScreen.preventAutoHideAsync();


export const unstable_settings = {
 anchor: '(tabs)',
};


export default function RootLayout() {
 const colorScheme = useColorScheme();
 return (
   <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
     <AuthProvider>
       <AnimatedSplashOverlay />
       <Stack>
         <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
         <Stack.Screen name="login" options={{ presentation: 'modal', title: 'Masuk' }} />
         <Stack.Screen name="formeditlocation" options={{ title: 'Edit Event' }} />
       </Stack>
     </AuthProvider>
   </ThemeProvider>
 );
}
