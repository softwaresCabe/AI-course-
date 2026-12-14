import { brand } from '@/lib/brand';

/** The Wrenstep mark: a small, quick wren on a purple tile. Same artwork as app/icon.svg. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#5B4BF5" />
      <g fill="#FFB020">
        <path d="M10.5 17.5 5 6.5l4.2.6 4.6 8.2z" />
        <ellipse cx="15.2" cy="19" rx="7.6" ry="6.2" />
        <circle cx="20.6" cy="13.4" r="4.4" />
        <path d="M24.4 12.4 28.6 13.6 24.6 15z" />
      </g>
      <circle cx="21.7" cy="12.6" r="0.95" fill="#5B4BF5" />
      <path d="M9.8 17.6c3.4-1.2 7.2-.4 9.6 2.6-3.6 1.8-7.6.8-9.6-2.6z" fill="#E08A00" />
      <path d="M13.5 24.8v2.6M17.5 24.8v2.6" stroke="#FFB020" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span className={`font-display text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>{brand.name}</span>
    </span>
  );
}
