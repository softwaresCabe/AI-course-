'use client';
import { useState } from 'react';

export default function CopyField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex gap-2">
      <input readOnly value={value} className="input font-mono !text-xs" onFocus={(e) => e.currentTarget.select()} aria-label="Link" />
      <button
        onClick={() => {
          navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="btn-ghost !py-2"
      >
        {copied ? '✓' : 'Copy'}
      </button>
    </div>
  );
}
