import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { brand } from '@/lib/brand';
import { legalDocs } from '@/lib/content';
import Markdown from '@/components/Markdown';

const TITLES: Record<string, string> = {
  terms: 'Terms of Service',
  privacy: 'Privacy Policy',
  'refund-policy': 'Refund Policy',
  'certificate-policy': 'Certificate Policy',
  'ai-disclosure': 'How our AI teachers work',
};
type P = { params: Promise<{ doc: string }> };

// Render per request: SUPPORT_EMAIL is a runtime secret on Fly, so a page built ahead of time would show the fallback address.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { doc } = await params;
  return { title: TITLES[doc] ?? 'Legal', alternates: { canonical: `/legal/${doc}` } };
}

export default async function Legal({ params }: P) {
  const { doc } = await params;
  if (!Object.hasOwn(legalDocs, doc)) notFound();
  const name = process.env.COMPANY_LEGAL_NAME?.trim();
  const address = process.env.COMPANY_MAILING_ADDRESS?.trim();
  const state = process.env.COMPANY_GOVERNING_STATE?.trim();
  const phone = process.env.COMPANY_PHONE?.trim();
  // Until the owner supplies the name, address and state, keep the policies explicitly in draft.
  const src = legalDocs[doc]
    .split('\n')
    .filter(line => (state || !line.includes('[STATE]')) && (phone || !line.includes('[PHONE]')))
    .join('\n')
    .replaceAll('[COMPANY LEGAL NAME]', name || 'the operator of Wrenstep')
    .replaceAll('[ADDRESS]', address || 'Mailing address pending')
    .replaceAll('[STATE]', state || '')
    .replaceAll('[PHONE]', phone || '')
    .replaceAll('{{SUPPORT_EMAIL}}', brand.supportEmail);
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="h-display text-4xl">{TITLES[doc] ?? doc}</h1>
      {(!name || !address || !state) && (
        <p className="mt-4 text-sm text-ink-soft">This draft is awaiting confirmation of the operator’s legal details and governing jurisdiction.</p>
      )}
      <Markdown source={src} className="mt-8" />
    </div>
  );
}
