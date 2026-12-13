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
          <div style={{ width: 54, height: 54, borderRadius: 14, background: '#5B4BF5', display: 'flex', alignItems: 'center', justifyContent: 'center', }}><svg width="60%" height="60%" viewBox="0 0 32 32"><path d="M18 5 9 18h6l-2 9 10-14h-6l1-8Z" fill="#FFB020" /></svg></div>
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
