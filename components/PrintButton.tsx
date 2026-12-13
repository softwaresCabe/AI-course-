'use client';
export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="mt-2 w-full text-center text-sm font-semibold text-ink-mute hover:text-ink">
      Download as PDF (print)
    </button>
  );
}
