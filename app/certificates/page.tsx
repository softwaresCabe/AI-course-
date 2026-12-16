import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = { title: 'Verify a certificate', description: 'Check that a Wrenstep certificate is genuine.', alternates: { canonical: '/certificates' } };

async function lookup(form: FormData) {
  'use server';
  const id = String(form.get('id') || '').trim().toUpperCase();
  redirect(`/certificates/${encodeURIComponent(id)}`);
}

export default function Verify() {
  return (
    <div className="container-x max-w-lg py-20">
      <h1 className="h-display text-3xl">Verify a certificate</h1>
      <p className="mt-2 text-ink-soft">Enter the certificate ID (like WS-AB12-CD34) to confirm it’s genuine and see what it covers.</p>
      <form action={lookup} className="mt-6 flex gap-2">
        <input name="id" required pattern="[A-Za-z]{2}-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}" placeholder="WS-XXXX-XXXX" className="input font-mono uppercase" />
        <button className="btn-primary">Verify</button>
      </form>
    </div>
  );
}
