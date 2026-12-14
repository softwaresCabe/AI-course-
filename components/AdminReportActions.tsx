'use client';
import { useState } from 'react';

// Admin buttons to close a learner's problem report.
export default function AdminReportActions({ id }: { id: number }) {
  const [status, setStatus] = useState<'open' | 'fixed' | 'dismissed'>('open');
  const [busy, setBusy] = useState(false);

  async function set(next: 'open' | 'fixed' | 'dismissed') {
    setBusy(true);
    const res = await fetch('/api/admin/reports', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, status: next }) });
    setBusy(false);
    if (res.ok) setStatus(next);
  }

  if (status !== 'open')
    return (
      <span className="text-xs text-ink-mute">
        Marked {status}.{' '}
        <button className="underline" onClick={() => set('open')} disabled={busy}>Undo</button>
      </span>
    );
  return (
    <span className="flex gap-2">
      <button className="rounded-lg border border-canvas-line px-2 py-0.5 text-xs font-semibold hover:border-mint" onClick={() => set('fixed')} disabled={busy}>Fixed</button>
      <button className="rounded-lg border border-canvas-line px-2 py-0.5 text-xs text-ink-mute hover:border-ink/20" onClick={() => set('dismissed')} disabled={busy}>Dismiss</button>
    </span>
  );
}
