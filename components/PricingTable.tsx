'use client';
import { useState } from 'react';
import Link from 'next/link';
import { pricing } from '@/lib/brand';

export default function PricingTable({
  monthly,
  annual,
  founding,
  showFounding,
  foundingSpotsLeft,
  guaranteeDays,
  courses,
  isPro,
}: {
  monthly: number;
  annual: number;
  founding: number;
  showFounding: boolean;
  foundingSpotsLeft?: number;
  guaranteeDays: number;
  courses: number;
  isPro: boolean;
}) {
  const [yearly, setYearly] = useState(true);
  const perMonth = yearly ? annual / 12 : monthly;
  const plan = yearly ? 'pro_annual' : 'pro_monthly';
  const save = Math.round((1 - annual / (monthly * 12)) * 100);
  return (
    <div>
      <div className="mx-auto flex w-fit items-center gap-1 rounded-full bg-white p-1 ring-1 ring-canvas-line">
        <button onClick={() => setYearly(false)} className={`rounded-full px-4 py-2 text-sm font-semibold ${!yearly ? 'bg-ink text-white' : 'text-ink-soft'}`}>Monthly</button>
        <button onClick={() => setYearly(true)} className={`rounded-full px-4 py-2 text-sm font-semibold ${yearly ? 'bg-ink text-white' : 'text-ink-soft'}`}>
          Yearly <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[11px] ${yearly ? 'bg-spark text-ink' : 'bg-spark-soft text-ink'}`}>save {save}%</span>
        </button>
      </div>
      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        <div className="card flex flex-col p-7">
          <h2 className="font-display text-xl font-bold">Free</h2>
          <p className="mt-1 text-sm text-ink-mute">Get a real win today</p>
          <div className="mt-5 font-display text-5xl font-extrabold">$0</div>
          <ul className="mt-6 flex-1 space-y-2.5 text-sm text-ink-soft">
            <li>✓ Full AI Quickstart course + certificate</li>
            <li>✓ Lesson 1 of every course</li>
            <li>✓ AI coach: 5 messages/day</li>
            <li>✓ All free guides</li>
          </ul>
          <Link href="/courses/ai-quickstart" className="btn-ghost mt-8">Start free</Link>
        </div>
        <div className="card relative flex flex-col border-2 border-brand p-7 shadow-pop">
          <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">Best value</span>
          <h2 className="font-display text-xl font-bold">Pro</h2>
          <p className="mt-1 text-sm text-ink-mute">Every skill, every certificate</p>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-display text-5xl font-extrabold">${perMonth.toFixed(perMonth % 1 ? 2 : 0)}</span>
            <span className="text-sm text-ink-mute">/month</span>
          </div>
          <p className="mt-1 h-5 text-xs text-ink-mute">{yearly ? `Billed $${annual} yearly` : 'Billed monthly, cancel anytime'}</p>
          <ul className="mt-6 flex-1 space-y-2.5 text-sm text-ink-soft">
            <li>✓ All {courses} courses in both tracks</li>
            <li>✓ New courses every month</li>
            <li>✓ Every certificate, verified + LinkedIn-ready</li>
            <li>✓ AI tutor & coach in every lesson (100/day)</li>
            <li>✓ {guaranteeDays}-day money-back guarantee</li>
          </ul>
          {isPro ? (
            <Link href="/dashboard" className="btn-primary mt-8">You’re Pro ✓</Link>
          ) : (
            <>
              <a href={`/checkout?plan=${plan}`} className="btn-primary mt-8" data-event="checkout_click">
                Get Pro {yearly ? 'yearly' : 'monthly'}
              </a>
              {showFounding && yearly && (
                <a href="/checkout?plan=pro_annual&founding=1" className="mt-3 rounded-xl bg-spark-soft p-3 text-center text-xs font-semibold text-ink ring-1 ring-spark/40 hover:ring-spark">
                  ⚡ Founding Member: ${founding} for your first year{typeof foundingSpotsLeft === 'number' ? ` · ${foundingSpotsLeft.toLocaleString('en-US')} spots left` : ' (limited)'}
                </a>
              )}
            </>
          )}
        </div>
        <div className="card flex flex-col p-7">
          <h2 className="font-display text-xl font-bold">Teams</h2>
          <p className="mt-1 text-sm text-ink-mute">Upskill everyone on AI</p>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-display text-5xl font-extrabold">${pricing.teams.perSeatMonthly}</span>
            <span className="text-sm text-ink-mute">/seat/month</span>
          </div>
          <p className="mt-1 h-5 text-xs text-ink-mute">Billed yearly · from 3 seats</p>
          <ul className="mt-6 flex-1 space-y-2.5 text-sm text-ink-soft">
            <li>✓ Everything in Pro for every seat</li>
            <li>✓ Admin dashboard: progress & certificates</li>
            <li>✓ Invite link, add seats anytime</li>
            <li>✓ One yearly bill for the whole team</li>
          </ul>
          <Link href="/teams" className="btn-ghost mt-8">Set up a team</Link>
        </div>
      </div>
    </div>
  );
}
