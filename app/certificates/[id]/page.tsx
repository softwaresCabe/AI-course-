import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCertificate, certificateUrl, linkedInAddUrl } from '@/lib/certificates';
import { getCourse } from '@/lib/content';
import { getUser } from '@/lib/auth';
import { brand } from '@/lib/brand';
import CertificateCard from '@/components/CertificateCard';
import ShareRow from '@/components/ShareRow';
import PrintButton from '@/components/PrintButton';

type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const cert = await getCertificate((await params).id);
  if (!cert) return { title: 'Certificate not found' };
  const course = getCourse(cert.course_slug);
  const title = `${cert.name_on_cert} earned ${course?.title ?? 'a certificate'}`;
  return {
    title,
    description: `Verified ${brand.name} certificate ${cert.id}: ${course?.subtitle ?? ''}`,
    openGraph: { title, url: `/certificates/${cert.id}` },
    robots: { index: false },
  };
}

export default async function CertificatePage({ params }: P) {
  const cert = await getCertificate((await params).id);
  if (!cert) notFound();
  const course = getCourse(cert.course_slug);
  if (!course) notFound();
  const viewer = await getUser();
  const isOwner = viewer?.id === cert.user_id;
  const issued = new Date(cert.issued_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const url = certificateUrl(cert.id);
  const referral = isOwner && viewer?.referral_code ? `${brand.url}/courses/${course.slug}?ref=${viewer.referral_code}` : `${brand.url}/courses/${course.slug}`;

  return (
    <div className="container-x max-w-4xl py-12">
      <div className={`mb-6 flex items-center gap-3 rounded-2xl p-4 text-sm ${cert.revoked_at ? 'bg-red-50 text-red-700' : 'bg-mint-soft text-ink'}`}>
        <span className="text-xl">{cert.revoked_at ? '⚠️' : '✅'}</span>
        {cert.revoked_at ? (
          <span>This certificate was revoked on {new Date(cert.revoked_at).toLocaleDateString()} and is no longer valid.</span>
        ) : (
          <span>
            <b>Verified.</b> {brand.name} issued this certificate to <b>{cert.name_on_cert}</b> on {issued} after a graded exam and practical project.
          </span>
        )}
      </div>
      <CertificateCard
        name={cert.name_on_cert}
        courseTitle={course.title}
        track={course.track === 'work' ? 'AI at Work' : 'AI Builder'}
        issued={issued}
        certId={cert.id}
        score={cert.score}
        teacher={course.teacher}
      />
      {!cert.revoked_at && (
        <div className="no-print mt-8 grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold">Skills demonstrated</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              {course.outcomes.map((o) => (
                <li key={o} className="flex gap-2"><span className="text-mint">✓</span>{o}</li>
              ))}
            </ul>
          </div>
          <div className="card p-6">
            {isOwner ? (
              <>
                <h2 className="font-display text-lg font-bold">Share your win</h2>
                <a href={linkedInAddUrl(cert, course.title)} target="_blank" rel="noopener" className="btn-primary mt-4 w-full">Add to LinkedIn profile</a>
                <ShareRow url={url} text={`I just earned my "${course.title}" certificate from ${brand.name}. Short, hands-on AI lessons. Try the first lesson free:`} shareUrl={referral} />
                <PrintButton />
              </>
            ) : (
              <>
                <h2 className="font-display text-lg font-bold">Learn this skill</h2>
                <p className="mt-2 text-sm text-ink-soft">{course.subtitle}</p>
                <Link href={`/courses/${course.slug}`} className="btn-primary mt-4 w-full">Try the first lesson free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
