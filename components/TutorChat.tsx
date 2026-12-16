'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import TeacherAvatar from './TeacherAvatar';
import { AiText } from './ai-text';
import { streamText } from './streamText';

type Msg = { role: 'user' | 'assistant'; content: string };

export default function TutorChat({ course, lesson, teacher, signedIn, suggestions }: { course: string; lesson: string; teacher: { name: string; color: string }; signedIn: boolean; suggestions: string[] }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setErr('');
    const next: Msg[] = [...msgs, { role: 'user', content: text.trim() }];
    setMsgs([...next, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);
    try {
      await streamText('/api/tutor', { course, lesson, messages: next }, (full) => setMsgs([...next, { role: 'assistant', content: full }]));
    } catch (e) {
      setErr((e as Error).message);
      setMsgs(next.slice(0, -1));
      setInput(current => current || text);
    }
    setBusy(false);
  }

  return (
    <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 flex h-[min(560px,75vh)] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-canvas-line bg-white shadow-pop">
          <div className="flex items-center gap-3 border-b border-canvas-line px-4 py-3">
            <TeacherAvatar name={teacher.name} color={teacher.color} size={36} />
            <div className="flex-1">
              <div className="text-sm font-bold">Ask {teacher.name}</div>
              <div className="text-[11px] text-ink-mute">AI tutor · knows this lesson · can make mistakes</div>
            </div>
            <button onClick={() => setOpen(false)} className="text-ink-mute hover:text-ink" aria-label="Close tutor">✕</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {msgs.length === 0 && (
              <div className="space-y-2">
                <p className="text-sm text-ink-soft">Stuck, curious, or want an example for your own situation? Ask away.</p>
                {suggestions.map((s) => (
                  <button key={s} onClick={() => (signedIn ? send(s) : undefined)} disabled={!signedIn} className="block w-full rounded-xl border border-canvas-line p-2.5 text-left text-sm text-ink-soft hover:border-brand/40 disabled:opacity-60">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className="ml-8 rounded-2xl rounded-br-sm bg-brand px-3.5 py-2.5 text-sm text-white">{m.content}</div>
              ) : (
                <div key={i} className="mr-4 rounded-2xl rounded-bl-sm bg-canvas px-3.5 py-2.5">
                  {m.content ? <AiText text={m.content} /> : <span className="text-sm text-ink-mute">Thinking…</span>}
                </div>
              ),
            )}
            {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
            <div ref={end} />
          </div>
          {signedIn ? (
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-canvas-line p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Message ${teacher.name}…`} className="input !py-2" aria-label="Your question" />
              <button aria-label="Send question" className="btn-primary !px-4 !py-2" disabled={busy || !input.trim()}>↑</button>
            </form>
          ) : (
            <div className="border-t border-canvas-line p-4 text-sm">
              <Link href={`/login?next=/learn/${course}/${lesson}`} className="font-semibold text-brand underline">Sign in free</Link> to chat with {teacher.name}.
            </div>
          )}
        </div>
      )}
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full bg-ink py-2 pl-2 pr-4 text-sm font-semibold text-white shadow-pop hover:bg-ink-soft">
        <TeacherAvatar name={teacher.name} color={teacher.color} size={32} />
        {open ? 'Close' : `Ask ${teacher.name}`}
      </button>
    </div>
  );
}
