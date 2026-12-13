import { ImageResponse } from 'next/og';
import { brand } from '@/lib/brand';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = `${brand.name}: ${brand.tagline}`;

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: 'linear-gradient(135deg,#0F1222 0%,#2A1F7A 100%)', color: 'white', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 800 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: '#5B4BF5', display: 'flex', alignItems: 'center', justifyContent: 'center', }}><svg width="60%" height="60%" viewBox="0 0 32 32"><path d="M18 5 9 18h6l-2 9 10-14h-6l1-8Z" fill="#FFB020" /></svg></div>
          {brand.name}
        </div>
        <div style={{ fontSize: 84, fontWeight: 800, marginTop: 40, lineHeight: 1.05 }}>Learn an AI skill in minutes.</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: '#FFB020' }}>Use it today.</div>
        <div style={{ fontSize: 30, marginTop: 30, color: '#B9BEDA' }}>Short lessons · AI teachers · Verified certificates</div>
      </div>
    ),
    size,
  );
}
