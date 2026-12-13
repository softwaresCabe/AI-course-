import { brand } from '@/lib/brand';
import TeacherAvatar from './TeacherAvatar';
import Logo from './Logo';

export default function CertificateCard({
  name,
  courseTitle,
  track,
  issued,
  certId,
  score,
  teacher,
  sample = false,
}: {
  name: string;
  courseTitle: string;
  track: string;
  issued: string;
  certId: string;
  score?: number;
  teacher: { name: string; color: string };
  sample?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-canvas-line bg-white p-8 shadow-card sm:p-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-2xl" style={{ background: teacher.color }} />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand opacity-10 blur-2xl" />
      {sample && <div className="absolute right-6 top-20 rotate-6 rounded-lg border-2 border-ink/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-ink/30">Sample</div>}
      <div className="relative flex items-center justify-between">
        <Logo />
        <span className="chip">{track}</span>
      </div>
      <div className="relative mt-10 text-xs font-bold uppercase tracking-[0.25em] text-ink-mute">Certificate of completion</div>
      <div className="relative mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{name}</div>
      <p className="relative mt-3 text-ink-soft">
        has demonstrated the skills in <span className="font-semibold text-ink">{courseTitle}</span> by passing a graded assessment and a practical project
        {typeof score === 'number' ? <> with a score of <span className="font-semibold text-ink">{Math.round(score)}%</span></> : null}.
      </p>
      <div className="relative mt-10 flex flex-wrap items-end justify-between gap-6">
        <div className="flex items-center gap-3">
          <TeacherAvatar name={teacher.name} color={teacher.color} size={48} />
          <div className="text-sm">
            <div className="font-semibold text-ink">{teacher.name}</div>
            <div className="text-ink-mute">AI teacher, {brand.name}</div>
          </div>
        </div>
        <div className="text-right text-xs text-ink-mute">
          <div>Issued {issued}</div>
          <div className="font-mono text-ink">ID {certId}</div>
          <div>Verify at {brand.url.replace(/^https?:\/\//, '')}/certificates/{certId}</div>
        </div>
      </div>
    </div>
  );
}
