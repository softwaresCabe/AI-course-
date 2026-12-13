// A stylized, clearly non-human AI teacher avatar. Each course persona gets its own color
// and a deterministic face variant derived from its name. Mouth animates while speaking.

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export default function TeacherAvatar({
  name,
  color,
  size = 96,
  speaking = false,
}: {
  name: string;
  color: string;
  size?: number;
  speaking?: boolean;
}) {
  const h = hash(name);
  const variant = h % 3; // 0 round, 1 squircle, 2 hex-ish
  const eyeStyle = (h >> 3) % 3;
  const id = `av-${name.replace(/\W/g, '')}`;
  const shape =
    variant === 0 ? (
      <circle cx="50" cy="52" r="34" fill={`url(#${id})`} />
    ) : variant === 1 ? (
      <rect x="16" y="18" width="68" height="68" rx="24" fill={`url(#${id})`} />
    ) : (
      <path d="M50 16 81 34v36L50 88 19 70V34Z" fill={`url(#${id})`} strokeLinejoin="round" />
    );
  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${name}, AI teacher`} className={speaking ? '' : 'animate-floaty'}>
        <defs>
          <radialGradient id={id} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".55" />
            <stop offset=".35" stopColor={color} />
            <stop offset="1" stopColor={color} stopOpacity=".85" />
          </radialGradient>
        </defs>
        {/* halo */}
        <circle cx="50" cy="52" r="46" fill={color} opacity={speaking ? 0.18 : 0.1}>
          {speaking && <animate attributeName="r" values="42;47;42" dur="1.2s" repeatCount="indefinite" />}
        </circle>
        {shape}
        {/* antenna = "this is an AI" */}
        <line x1="50" y1="18" x2="50" y2="8" stroke={color} strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="7" r="4" fill="#FFB020" />
        {/* eyes */}
        {eyeStyle === 0 && (
          <g fill="#0F1222">
            <ellipse cx="38" cy="48" rx="4.5" ry="6">
              <animate attributeName="ry" values="6;6;0.6;6" keyTimes="0;0.92;0.96;1" dur="4s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="62" cy="48" rx="4.5" ry="6">
              <animate attributeName="ry" values="6;6;0.6;6" keyTimes="0;0.92;0.96;1" dur="4s" repeatCount="indefinite" />
            </ellipse>
          </g>
        )}
        {eyeStyle === 1 && (
          <g stroke="#0F1222" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M32 49q6-7 12 0" />
            <path d="M56 49q6-7 12 0" />
          </g>
        )}
        {eyeStyle === 2 && (
          <g fill="#0F1222">
            <rect x="32" y="43" width="11" height="9" rx="4.5" />
            <rect x="57" y="43" width="11" height="9" rx="4.5" />
            <circle cx="40" cy="46" r="1.6" fill="#fff" />
            <circle cx="65" cy="46" r="1.6" fill="#fff" />
          </g>
        )}
        {/* mouth */}
        {speaking ? (
          <g fill="#0F1222">
            {[42, 47, 52, 57].map((x, i) => (
              <rect key={x} x={x - 1.5} y="60" width="3" height="10" rx="1.5" style={{ transformOrigin: `${x}px 65px`, animation: `talk .${22 + i * 7}s ease-in-out infinite` }} />
            ))}
          </g>
        ) : (
          <path d="M41 63q9 7 18 0" stroke="#0F1222" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        )}
      </svg>
      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-ink px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-white">AI</span>
    </div>
  );
}
