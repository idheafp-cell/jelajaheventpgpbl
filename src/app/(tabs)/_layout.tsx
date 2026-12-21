import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { hasSeenWelcome } from '@/lib/welcome';

export default function TabsLayout() {
  // null = masih membaca penyimpanan
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    hasSeenWelcome().then(setSeen);
  }, []);

  if (seen === null) return null;
  if (!seen) return <Redirect href="/welcome" />;
  return <AppTabs />;
}
