import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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

export function generateStaticParams() {
  return Object.keys(legalDocs).map((doc) => ({ doc }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { doc } = await params;
  return { title: TITLES[doc] ?? 'Legal', alternates: { canonical: `/legal/${doc}` } };
}

export default async function Legal({ params }: P) {
  const { doc } = await params;
  const src = legalDocs[doc];
  if (!src) notFound();
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="h-display text-4xl">{TITLES[doc] ?? doc}</h1>
      <Markdown source={src} className="mt-8" />
    </div>
  );
}
