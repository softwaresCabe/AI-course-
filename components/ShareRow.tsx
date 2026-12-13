'use client';
import { useState } from 'react';

export default function ShareRow({ url, text, shareUrl }: { url: string; text: string; shareUrl: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  return (
    <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
      <a className="btn-ghost !px-2 !py-2" target="_blank" rel="noopener" href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}>Post</a>
      <a className="btn-ghost !px-2 !py-2" target="_blank" rel="noopener" href={`https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(shareUrl)}`}>X</a>
      <button
        className="btn-ghost !px-2 !py-2"
        onClick={() => {
          navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? 'Copied ✓' : 'Copy link'}
      </button>
    </div>
  );
}
