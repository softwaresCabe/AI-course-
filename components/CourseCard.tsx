import Link from 'next/link';
import type { Course } from '@/lib/content/types';
import TeacherAvatar from './TeacherAvatar';

export default function CourseCard({ course, progress }: { course: Course; progress?: number }) {
  const soon = course.status === 'soon';
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group card relative flex flex-col overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-pop"
    >
      <div className="absolute inset-x-0 top-0 h-1" style={{ background: course.teacher.color }} />
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <span className="chip">{course.track === 'work' ? 'AI at Work' : 'AI Builder'}</span>
          <span className="chip">{course.level}</span>
          {course.free && <span className="chip !border-mint/30 !bg-mint-soft !text-mint">Free</span>}
          {soon && <span className="chip !border-spark/40 !bg-spark-soft !text-ink">Coming soon</span>}
        </div>
        <TeacherAvatar name={course.teacher.name} color={course.teacher.color} size={44} />
      </div>
      <h3 className="mt-4 font-display text-lg font-bold leading-snug text-ink group-hover:text-brand">{course.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-mute">{course.subtitle}</p>
      <div className="mt-auto flex items-center gap-3 pt-5 text-xs font-medium text-ink-mute">
        {!soon && (
          <>
            <span>{course.lessons.length} lessons</span>
            <span>·</span>
            <span>{course.minutes} min</span>
            <span>·</span>
            <span>Certificate</span>
          </>
        )}
        {soon && <span>Join the waitlist →</span>}
      </div>
      {typeof progress === 'number' && progress > 0 && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas-line">
          <div className="h-full rounded-full bg-mint" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      )}
    </Link>
  );
}
