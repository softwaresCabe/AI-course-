// Single source of truth for brand + pricing copy. "Wrenstep" was chosen 2026-12-14 (see company/name-check.md);
// wrenstep.com was bought 2026-12-14 and the site went live there 2026-12-15.
export const brand = {
  name: 'Wrenstep',
  tagline: 'Learn an AI skill in minutes. Use it today.',
  description:
    'Short, hands-on AI courses taught by AI teachers — for professionals and developers. Practical skills, real exercises, verifiable certificates.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  supportEmail: process.env.SUPPORT_EMAIL || 'support@example.com',
  social: {
    linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || '',
    x: process.env.NEXT_PUBLIC_X_URL || '',
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || '',
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || '',
  },
};

export type PlanKey = 'pro_monthly' | 'pro_annual' | 'teams_annual';

export const pricing = {
  pro: {
    monthly: 29,
    annual: 199, // ≈ $16.58/mo — the default choice on the pricing page
    founding: 149, // first-year price for Founding Members (Stripe coupon)
  },
  teams: { perSeatMonthly: 17, minSeats: 3 }, // owner decision 2026-12-15 (was $25)
  guaranteeDays: 14,
  freeTutorMessagesPerDay: 5,
  proTutorMessagesPerDay: 100,
};

export const tracks = {
  work: {
    key: 'work' as const,
    name: 'AI at Work',
    blurb: 'For marketers, operators, sales, managers and founders. No code — just hours back every week.',
  },
  builder: {
    key: 'builder' as const,
    name: 'AI Builder',
    blurb: 'For developers. Ship AI features with real code: APIs, RAG, agents, evals.',
  },
};
