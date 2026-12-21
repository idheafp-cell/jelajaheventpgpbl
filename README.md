# Jelajah Event

Aplikasi seluler untuk menemukan acara kuliner, musik, olahraga, dan budaya di Daerah Istimewa Yogyakarta lewat feed dan peta.

Produk akhir Responsi Praktikum Pemrograman Geospasial: Perangkat Bergerak Lanjut (PGPBL) 2026, Sarjana Terapan Sistem Informasi Geografis, Sekolah Vokasi, Universitas Gadjah Mada.

Pembuat: Idhea Fasih Pratiwi

## Deskripsi produk

Informasi acara di Yogyakarta tersebar di banyak akun media sosial. Jelajah Event mengumpulkannya dalam satu aplikasi, lengkap dengan lokasi pada peta.

Halaman utama:

| Halaman | Fungsi |
| --- | --- |
| Beranda | Feed vertikal acara (berlangsung dan akan datang). Setiap halaman bisa menampilkan foto atau video acara. |
| Peta | Peta OpenStreetMap dengan penanda per kategori dan popup ringkasan acara. |
| Daftar | Daftar acara dengan pencarian, filter status waktu, dan filter kategori. |
| Tambah / Ubah | Form acara dengan validasi, pemilihan koordinat langsung dari peta, unggah foto, dan tautan video. |

Peran pengguna:

| Peran | Lihat | Tambah | Ubah dan hapus |
| --- | --- | --- | --- |
| Tamu | Ya | - | - |
| Kontributor | Ya | Ya | Hanya acara miliknya |
| Admin | Ya | Ya | Semua acara |

Peran disimpan di Firebase pada `users/{uid}/role`. Akun yang baru mendaftar otomatis menjadi kontributor. Peran admin diberikan dengan mengubah nilai tersebut langsung di Firebase Console.

## Komponen pembangun

- Expo SDK 58, React Native 0.88, Expo Router (tab native), TypeScript
- Firebase Authentication (email dan kata sandi)
- Firebase Realtime Database (`events`, `eventImages`, `users`)
- Leaflet 1.9 dan tile OpenStreetMap, dijalankan di `react-native-webview`
- `expo-image-picker` dan `expo-image-manipulator` untuk foto acara
- `expo-video` untuk video latar pada feed
- `react-native-svg`, `react-native-reanimated`, Font Awesome 6, Plus Jakarta Sans, Unbounded, Caveat

## Sumber data

- Peta dasar: OpenStreetMap (&copy; OpenStreetMap contributors).
- Data acara dan foto: dimasukkan pengguna lewat aplikasi dan disimpan di Firebase Realtime Database.
- Data awal: 13 acara fiktif untuk uji tampilan yang dimasukkan langsung ke Firebase. Ini bukan jadwal acara yang sebenarnya. Foto Pameran Batik Imogiri: ANTARA Foto.
- Video: tidak disimpan di Firebase. Pengguna mengisi tautan langsung ke berkas video.

## Tangkapan layar

Tangkapan layar diambil dari pratinjau aplikasi. Tampilan di perangkat bisa sedikit berbeda.

| Pengantar | Beranda | Peta |
| --- | --- | --- |
| ![Pengantar](docs/screenshots/welcome-1.png) | ![Beranda](docs/screenshots/beranda.png) | ![Peta](docs/screenshots/peta-map.png) |

| Daftar | Masuk |
| --- | --- |
| ![Daftar](docs/screenshots/daftar.png) | ![Masuk](docs/screenshots/login.png) |

## Menjalankan proyek

Prasyarat: Node.js, akun Firebase dengan Authentication (Email/Password) dan Realtime Database aktif.

```bash
npm install
npx expo start
```

Buka dengan Expo Go (Android atau iOS) lewat kode QR. Konfigurasi Firebase ada di `src/lib/firebase.ts`.

Aturan keamanan database ada di `database.rules.json`. Salin isinya ke Firebase Console, menu Realtime Database, tab Rules, lalu Publish.

## Struktur kode

```
src/app/(tabs)/    index (Beranda), peta, daftar, tambah
src/app/event/     ubah acara
src/app/login.tsx  masuk dan daftar
src/app/welcome.tsx  layar pengantar
src/components/    peta (osm-map, osm-html), form acara, filter, ikon
src/lib/           data acara (events.ts), akun (auth-context.tsx), foto, Firebase
database.rules.json  aturan akses Firebase
```


