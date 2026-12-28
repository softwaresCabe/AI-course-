'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import TeacherAvatar from './TeacherAvatar';
import ReportProblem from './ReportProblem';
import type { Slide, Teacher } from '@/lib/content/types';

// Narrated slide player for the AI teacher.
// Uses pre-generated neural-voice MP3s when available (scripts/gen-voice.mjs),
// otherwise falls back to the browser's built-in speech synthesis.

const VOICE_PREFS: Record<Teacher['voice'], RegExp[]> = {
  warm: [/Ava|Samantha|Jenny|Aria|Google US English/i],
  bright: [/Aria|Emma|Allison|Google US English|Samantha/i],
  calm: [/Andrew|Guy|Daniel|Google UK English Male|Alex/i],
  crisp: [/Brian|Christopher|Google UK English Female|Serena|Karen/i],
};

function pickVoice(family: Teacher['voice']): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices().filter((v) => v.lang.startsWith('en')) ?? [];
  const natural = voices.filter((v) => /natural|neural|online|premium|enhanced/i.test(v.name));
  for (const re of VOICE_PREFS[family]) {
    const v = natural.find((x) => re.test(x.name)) || voices.find((x) => re.test(x.name));
    if (v) return v;
  }
  return natural[0] || voices.find((v) => v.lang === 'en-US') || voices[0];
}

export default function TeacherPlayer({
  courseSlug,
  lessonSlug,
  teacher,
  slides,
  hasAudio,
  signedIn = false,
  onFinished,
  nextSectionId,
  nextSectionLabel = 'Next: try it yourself',
}: {
  courseSlug: string;
  lessonSlug: string;
  teacher: Teacher;
  slides: Slide[];
  hasAudio: boolean;
  signedIn?: boolean;
  onFinished?: () => void;
  /** Element to scroll to when the narration ends (e.g. the exercise). */
  nextSectionId?: string;
  nextSectionLabel?: string;
}) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [captions, setCaptions] = useState(true);
  const [playbackError, setPlaybackError] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rateRef = useRef(1);
  const playingRef = useRef(false);
  const slide = slides[i];

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.pause();
      audioRef.current.onerror = null;
    }
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
  }, []);

  const advance = useCallback((idx: number) => {
    if (!playingRef.current) return;
    if (idx + 1 < slides.length) {
      setI(idx + 1);
      return;
    }
    playingRef.current = false;
    setPlaying(false);
    setFinished(true);
    onFinished?.();
  }, [slides.length, onFinished]);

  const speak = useCallback(
    (idx: number) => {
      stop();
      const s = slides[idx];
      if (!s) return;
      setPlaybackError(false);
      const failed = () => {
        playingRef.current = false;
        setPlaying(false);
        setCaptions(true);
        setPlaybackError(true);
      };
      if (hasAudio) {
        // Reuse the element the learner started so the next slide keeps playback permission.
        const a = audioRef.current;
        if (!a) return failed();
        a.src = `/audio/${courseSlug}/${lessonSlug}/${idx + 1}.mp3`;
        a.playbackRate = rateRef.current;
        a.onended = () => advance(idx);
        a.onerror = failed;
        a.play().catch(() => {
          if (a.onerror === failed) failed();
        });
      } else if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(s.narration);
        const v = pickVoice(teacher.voice);
        if (v) u.voice = v;
        u.rate = rateRef.current;
        u.pitch = teacher.voice === 'bright' ? 1.08 : teacher.voice === 'calm' ? 0.95 : 1;
        u.onend = () => advance(idx);
        u.onerror = event => {
          if (!['interrupted', 'canceled'].includes(event.error)) failed();
        };
        window.speechSynthesis.speak(u);
      } else failed();
    },
    [advance, courseSlug, hasAudio, lessonSlug, slides, stop, teacher.voice],
  );

  // Speed changes apply to the audio already playing instead of restarting the slide.
  // (Browser speech voices pick up the new speed on the next slide.)
  useEffect(() => {
    rateRef.current = rate;
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, [rate]);

  // (Re)start narration when the slide changes while playing.
  useEffect(() => {
    if (playingRef.current) speak(i);
  }, [i, speak]);

  useEffect(() => {
    // Voices load asynchronously in some browsers.
    window.speechSynthesis?.getVoices();
    return () => stop();
  }, [stop]);

  const toggle = () => {
    setStarted(true);
    setFinished(false);
    if (!playing && finished && i === slides.length - 1) {
      // Replay from the start after the lesson ended.
      playingRef.current = true;
      setPlaying(true);
      if (i === 0) speak(0);
      else setI(0);
      return;
    }
    if (playing) {
      playingRef.current = false;
      setPlaying(false);
      stop();
    } else {
      playingRef.current = true;
      setPlaying(true);
      speak(i);
    }
  };
  const go = (n: number) => {
    setFinished(false);
    setI(Math.max(0, Math.min(slides.length - 1, n)));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <section aria-label={`${teacher.name} teaches this lesson`} className="overflow-hidden rounded-3xl bg-ink text-white shadow-pop">
      {/* On phones the slide sits in the flow, so the box grows past 16:10 when the text needs it instead of cutting it off. */}
      <div className="relative grid aspect-[16/10] w-full sm:aspect-[16/9]" data-testid="slide" style={{ background: `radial-gradient(120% 90% at 85% 10%, ${teacher.color}55, transparent 55%), radial-gradient(90% 80% at 0% 100%, #5B4BF544, transparent 60%), #0F1222` }}>
        <div key={i} className={`flex min-w-0 flex-col justify-center gap-4 px-6 pt-8 animate-fadeup sm:absolute sm:inset-0 sm:px-12 sm:pb-8 ${slide.code ? 'pb-28' : 'pb-8'}`}>
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">
            {i + 1} / {slides.length}
          </div>
          <h3 className="max-w-[80%] font-display text-2xl font-extrabold leading-tight sm:text-4xl">{slide.title}</h3>
          {slide.points && slide.points.length > 0 && (
            <ul className="max-w-[78%] space-y-2 text-sm text-white/85 sm:text-lg">
              {slide.points.map((p, k) => (
                <li key={k} className="flex gap-3 animate-fadeup" style={{ animationDelay: `${150 + k * 220}ms` }}>
                  <span className="mt-2 h-2 w-2 flex-none rounded-full" style={{ background: teacher.color }} />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          )}
          {slide.code && (
            <pre className="max-h-56 max-w-full sm:max-h-[45%] sm:max-w-[85%] overflow-auto rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-[11px] leading-relaxed text-[#E7E9FF] sm:text-sm">{slide.code}</pre>
          )}
        </div>
        <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-6">
          <TeacherAvatar name={teacher.name} color={teacher.color} size={76} speaking={playing} />
        </div>
        {finished && !playing && nextSectionId && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink/70 backdrop-blur-[2px] animate-fadeup">
            <div className="text-sm font-semibold text-white/80">Nice. That’s the lesson.</div>
            <button
              onClick={() => document.getElementById(nextSectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-ink shadow-pop"
            >
              {nextSectionLabel} ↓
            </button>
            <button onClick={toggle} className="min-h-9 text-xs font-semibold text-white/70 underline hover:text-white">Replay lesson</button>
          </div>
        )}
        {!started && (
          <button onClick={toggle} className="absolute inset-0 flex items-center justify-center bg-ink/40 backdrop-blur-[2px] transition hover:bg-ink/30" aria-label="Play lesson">
            <span className="flex items-center gap-3 rounded-full bg-white px-6 py-3 font-semibold text-ink shadow-pop">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              Play with {teacher.name}
            </span>
          </button>
        )}
      </div>
      {hasAudio && <audio ref={audioRef} />}
      {hasAudio && started && i + 1 < slides.length && (
        <audio preload="auto" src={`/audio/${courseSlug}/${lessonSlug}/${i + 2}.mp3`} />
      )}
      {playbackError && (
        <p role="status" className="px-5 py-3 text-sm">Audio couldn’t play. Use the captions and slide controls or press Resume to retry.</p>
      )}
      {captions && started && (
        <p className="border-t border-white/10 bg-black/30 px-5 py-3 text-sm leading-relaxed text-white/85 sm:px-8" aria-live="polite">
          {slide.narration}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-4 py-3 sm:px-6">
        <button onClick={() => go(i - 1)} disabled={i === 0} className="min-h-10 min-w-10 rounded-lg px-2 py-1.5 text-white/80 hover:bg-white/10 disabled:opacity-30" aria-label="Previous slide">
          ‹
        </button>
        <button onClick={toggle} className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-ink">
          {playing ? 'Pause' : finished ? 'Replay' : started ? 'Resume' : 'Play'}
        </button>
        <button onClick={() => go(i + 1)} disabled={i === slides.length - 1} className="min-h-10 min-w-10 rounded-lg px-2 py-1.5 text-white/80 hover:bg-white/10 disabled:opacity-30" aria-label="Next slide">
          ›
        </button>
        <div className="order-last flex basis-full flex-wrap gap-1 md:order-none md:flex-1">
          {slides.map((_, k) => (
            <button key={k} onClick={() => go(k)} aria-label={`Slide ${k + 1}`} aria-current={k === i ? 'step' : undefined}
              className="min-h-10 min-w-8 flex-1 rounded px-0.5 hover:bg-white/10">
              <span className="block h-1.5 rounded-full bg-white/15 transition" style={k <= i ? { background: teacher.color } : undefined} />
            </button>
          ))}
        </div>
        <button
          onClick={() => setRate((r) => (r >= 1.5 ? 1 : Math.round((r + 0.25) * 100) / 100))}
          className="rounded-lg px-2 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10"
          aria-label="Playback speed"
        >
          {rate}×
        </button>
        <button aria-label="Captions" aria-pressed={captions} onClick={() => setCaptions((c) => !c)} className={`rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-white/10 ${captions ? 'text-white' : 'text-white/50'}`}>
          CC
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 bg-black/30 px-5 py-2 text-[11px] text-white/45 sm:px-8">
        <span className="font-semibold text-white/70">{teacher.name}</span> is an AI teacher · voice is synthetic ·{' '}
        <a className="underline hover:text-white/80" href="/legal/ai-disclosure">how this works</a>
        <span className="ml-auto">
          <ReportProblem key={i} course={courseSlug} lesson={lessonSlug} target="slide" refId={String(i + 1)} signedIn={signedIn} dark label={`Report a problem with slide ${i + 1}`} />
        </span>
      </div>
    </section>
  );
}
