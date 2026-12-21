import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { buildOsmHtml, type OsmMarker } from '@/components/osm-html';

// Alamat dasar generik supaya permintaan ubin OSM punya Referer yang mengenali aplikasi.
const BASE_URL = 'https://jelajah-event.local/';

type Point = { latitude: number; longitude: number };

type Props = {
  markers?: OsmMarker[];
  /** buka popup event tertentu; ubah nonce untuk memfokuskan ulang */
  focus?: { id: string; nonce?: string };
  onDetail?: (id: string) => void;
  /** aktifkan mode pilih titik (form tambah/edit) */
  onPick?: (point: Point) => void;
  point?: Point | null;
};

export function OsmMap({ markers, focus, onDetail, onPick, point }: Props) {
  const webRef = useRef<WebView<object>>(null);
  const html = useMemo(() => buildOsmHtml(), []);
  // Bertambah setiap halaman peta selesai dimuat, agar data dikirim ulang.
  const [ready, setReady] = useState(0);
  const picking = !!onPick;

  const run = useCallback((script: string) => webRef.current?.injectJavaScript(`${script}; true;`), []);

  const markersJson = JSON.stringify(markers ?? []);
  const pointJson = JSON.stringify(point ?? null);

  useEffect(() => {
    if (ready) run(`window.setMarkers(${markersJson})`);
  }, [ready, markersJson, run]);

  useEffect(() => {
    if (ready && focus?.id) run(`window.focusMarker(${JSON.stringify(focus.id)})`);
  }, [ready, focus?.id, focus?.nonce, run]);

  useEffect(() => {
    if (ready && picking) run('window.enablePicker()');
  }, [ready, picking, run]);

  useEffect(() => {
    if (ready && picking) run(`window.setPoint(${pointJson})`);
  }, [ready, picking, pointJson, run]);

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      if (message.type === 'ready') setReady((n) => n + 1);
      if (message.type === 'detail') onDetail?.(String(message.id));
      if (message.type === 'pick') onPick?.({ latitude: message.latitude, longitude: message.longitude });
    } catch (e) {
      console.warn('Pesan peta tidak dikenali', e);
    }
  };

  // Tipe bawaan pustaka (P = undefined) membuat props menjadi never, jadi generiknya diisi.
  return (
    <WebView<object>
      ref={webRef}
      style={styles.map}
      originWhitelist={['*']}
      source={{ html, baseUrl: BASE_URL }}
      applicationNameForUserAgent="JelajahEvent/1.0"
      onMessage={onMessage}
      nestedScrollEnabled
      onShouldStartLoadWithRequest={(request) => {
        // Tautan atribusi dibuka di browser, bukan di dalam peta.
        if (request.url.startsWith(BASE_URL) || !request.url.startsWith('http')) return true;
        Linking.openURL(request.url);
        return false;
      }}
    />
  );
}

const styles = StyleSheet.create({
  map: { flex: 1, backgroundColor: 'transparent' },
});
