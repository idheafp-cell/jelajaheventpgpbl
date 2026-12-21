// Stiker ilustrasi digambar sendiri dengan SVG, jadi tidak perlu mengunduh gambar.
// Tiap stiker punya "alas" (diberi garis tepi putih ala stiker potong) dan "rincian".

import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type StickerName = 'ramen' | 'vinyl' | 'sepatu' | 'candi' | 'tugu' | 'kamera' | 'pesawat' | 'bunga' | 'matahari';

type Art = { base: ReactNode; detail?: ReactNode };

const ART: Record<StickerName, Art> = {
  ramen: {
    base: (
      <>
        <Path d="M10 48h80c0 24-18 40-40 40S10 72 10 48Z" fill="#e8685c" />
        <Ellipse cx="50" cy="48" rx="40" ry="14" fill="#ffd978" />
        <Path d="M56 40 88 8l5 5-30 32ZM44 40 74 6l5 4-29 36Z" fill="#8a5233" />
      </>
    ),
    detail: (
      <>
        <Path
          d="M22 48c6-6 10 6 16 0s10 6 16 0 10 6 16 0"
          stroke="#e8a93a"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <Circle cx="36" cy="43" r="8" fill="#fff" />
        <Circle cx="36" cy="43" r="4" fill="#f59e2c" />
        <Path d="M60 38c6-8 16-6 18 2-6 4-12 3-18-2Z" fill="#5a9a46" />
        <Path d="M20 62c8 10 18 15 30 15s22-5 30-15" stroke="#fff" strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  vinyl: {
    base: (
      <>
        <Circle cx="46" cy="54" r="36" fill="#2b2530" />
        <Path d="M70 12 94 8v34a10 9 0 1 1-6-8V20l-12 2v28a10 9 0 1 1-6-8Z" fill="#7e55b5" />
      </>
    ),
    detail: (
      <>
        <Circle cx="46" cy="54" r="27" stroke="#5a5060" strokeWidth="1.5" fill="none" />
        <Circle cx="46" cy="54" r="20" stroke="#5a5060" strokeWidth="1.5" fill="none" />
        <Circle cx="46" cy="54" r="12" fill="#f2bd30" />
        <Circle cx="46" cy="54" r="3" fill="#fff" />
      </>
    ),
  },
  sepatu: {
    base: (
      <>
        <Path d="M10 40c10 8 20 4 24-6l16 6c8 14 22 18 36 20 6 1 8 6 6 12H10c-4-8-4-24 0-32Z" fill="#5aa244" />
        <Path d="M8 70h86v6c0 4-4 7-8 7H16c-4 0-8-3-8-7Z" fill="#fdfdfd" />
      </>
    ),
    detail: (
      <>
        <Path d="m42 43-8 9M52 48l-8 9M61 53l-7 9" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <Path d="M12 62c18 8 38 8 52-2" stroke="#f2bd30" strokeWidth="5" strokeLinecap="round" fill="none" />
        <Path d="M10 76h82" stroke="#c9c2bd" strokeWidth="2" />
      </>
    ),
  },
  candi: {
    base: (
      <>
        <Path d="M50 4 60 24H40Z" fill="#b06a3c" />
        <Path d="M36 24h28l5 20H31Z" fill="#c9804a" />
        <Path d="M27 44h46l5 20H22Z" fill="#b06a3c" />
        <Path d="M16 64h68l4 22H12Z" fill="#c9804a" />
        <Path d="M16 42 24 26l8 16v22H16ZM68 42l8-16 8 16v22H68Z" fill="#a35f36" />
        <Rect x="6" y="84" width="88" height="9" rx="3" fill="#7a4526" />
      </>
    ),
    detail: (
      <>
        <Path d="M43 86V72c0-9 14-9 14 0v14Z" fill="#5a3019" />
        <Path d="M45 44v-8c0-6 10-6 10 0v8ZM34 62v-8c0-5 8-5 8 0v8ZM58 62v-8c0-5 8-5 8 0v8Z" fill="#7a4526" />
        <Path d="M36 24h28M27 44h46M16 64h68" stroke="#f0b982" strokeWidth="2.5" />
      </>
    ),
  },
  tugu: {
    base: (
      <>
        <Circle cx="50" cy="13" r="9" fill="#f2bd30" />
        <Path d="M45 22h10l7 52H38Z" fill="#fbf7f0" />
        <Rect x="32" y="72" width="36" height="10" rx="2" fill="#f1e7da" />
        <Rect x="24" y="82" width="52" height="12" rx="2" fill="#e3d4c2" />
      </>
    ),
    detail: (
      <>
        <Path d="M43 34h14M41 48h18M39 62h22" stroke="#d9a62b" strokeWidth="3" />
        <Path d="M45 22h10l7 52H38Z" stroke="#c8b79f" strokeWidth="1.5" fill="none" />
        <Path d="M47 76h6" stroke="#d9a62b" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  kamera: {
    base: (
      <>
        <Rect x="10" y="28" width="80" height="54" rx="12" fill="#f2bd30" />
        <Path d="m32 28 6-12h24l6 12Z" fill="#e0a817" />
      </>
    ),
    detail: (
      <>
        <Circle cx="50" cy="55" r="20" fill="#2b2530" />
        <Circle cx="50" cy="55" r="12" fill="#6fb6e8" />
        <Circle cx="45" cy="50" r="4" fill="#fff" />
        <Rect x="72" y="36" width="10" height="8" rx="2" fill="#fff" />
        <Rect x="17" y="36" width="12" height="5" rx="2" fill="#e8685c" />
      </>
    ),
  },
  pesawat: {
    base: <Path d="M8 52 90 14c5-2 8 2 5 6L62 56l4 30-9 5-13-26-18 12-1 13-7 2-4-18-14-12 5-6Z" fill="#6fb6e8" />,
    detail: <Path d="m26 70 40-30" stroke="#fff" strokeWidth="3" strokeLinecap="round" />,
  },
  bunga: {
    base: (
      <G fill="#f7a8b0">
        <Circle cx="50" cy="24" r="19" />
        <Circle cx="76" cy="43" r="19" />
        <Circle cx="66" cy="73" r="19" />
        <Circle cx="34" cy="73" r="19" />
        <Circle cx="24" cy="43" r="19" />
      </G>
    ),
    detail: (
      <>
        <Circle cx="50" cy="51" r="14" fill="#fde79a" />
        <Circle cx="45" cy="48" r="2.5" fill="#c4483e" />
        <Circle cx="55" cy="48" r="2.5" fill="#c4483e" />
        <Path d="M43 55c4 5 10 5 14 0" stroke="#c4483e" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </>
    ),
  },
  matahari: {
    base: <Circle cx="50" cy="50" r="40" fill="#ffd84a" />,
    detail: (
      <>
        <Circle cx="37" cy="43" r="4" fill="#1e1b1b" />
        <Circle cx="63" cy="43" r="4" fill="#1e1b1b" />
        <Path d="M32 60c9 14 27 14 36 0" stroke="#1e1b1b" strokeWidth="5" strokeLinecap="round" fill="none" />
      </>
    ),
  },
};

type Props = { name: StickerName; size: number; rotate?: number };

export function Sticker({ name, size, rotate = 0 }: Props) {
  const art = ART[name];
  return (
    <Svg width={size} height={size} viewBox="-8 -8 116 116" style={{ transform: [{ rotate: `${rotate}deg` }] }}>
      {/* garis tepi: bayangan tipis lalu putih */}
      <G stroke="rgba(60,35,30,0.12)" strokeWidth="14" strokeLinejoin="round">
        {art.base}
      </G>
      <G stroke="#fff" strokeWidth="10" strokeLinejoin="round">
        {art.base}
      </G>
      {art.base}
      {art.detail}
    </Svg>
  );
}
