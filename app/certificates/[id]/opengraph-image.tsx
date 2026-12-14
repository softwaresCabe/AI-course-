import { ImageResponse } from 'next/og';
import { getCertificate } from '@/lib/certificates';
import { getCourse } from '@/lib/content';
import { brand } from '@/lib/brand';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OG({ params }: { params: Promise<{ id: string }> }) {
  const cert = await getCertificate((await params).id);
  const course = cert ? getCourse(cert.course_slug) : undefined;
  const color = course?.teacher.color ?? '#5B4BF5';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 70, background: '#0F1222', color: 'white', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 800 }}>
          <svg width="54" height="54" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#5B4BF5" /><g fill="#FFB020"><path d="M10.5 17.5 5 6.5l4.2.6 4.6 8.2z" /><ellipse cx="15.2" cy="19" rx="7.6" ry="6.2" /><circle cx="20.6" cy="13.4" r="4.4" /><path d="M24.4 12.4 28.6 13.6 24.6 15z" /></g><circle cx="21.7" cy="12.6" r="0.95" fill="#5B4BF5" /><path d="M9.8 17.6c3.4-1.2 7.2-.4 9.6 2.6-3.6 1.8-7.6.8-9.6-2.6z" fill="#E08A00" /><path d="M13.5 24.8v2.6M17.5 24.8v2.6" stroke="#FFB020" strokeWidth="1.3" strokeLinecap="round" /></svg>
          {brand.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 26, letterSpacing: 6, color: '#9AA0BF' }}>CERTIFICATE · VERIFIED</div>
          <div style={{ fontSize: 76, fontWeight: 800, marginTop: 16 }}>{cert?.name_on_cert ?? 'Certificate'}</div>
          <div style={{ fontSize: 40, marginTop: 12, color }}>{course?.title ?? ''}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, color: '#9AA0BF' }}>
          <span>ID {cert?.id ?? ''}</span>
          <span>{brand.url.replace(/^https?:\/\//, '')}/certificates</span>
        </div>
      </div>
    ),
    size,
  );
}
