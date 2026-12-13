# Working on SkillSprint (notes for AI agents)

SkillSprint is an AI-skills education company: a Next.js 16 + Postgres + Stripe app, plus its content and business docs. Read `README.md` first.

## Ground rules
- **Never fabricate social proof.** That means no invented testimonials, learner counts, ratings, logos or "as seen in". Use real data from `/admin` or nothing.
- **AI teachers are always disclosed as AI.** Don't give them human photos or real people's voices.
- **No third-party videos.** All lesson content is original.
- **No paid ads by default.** Growth is organic: content, SEO, short video, LinkedIn, email, referrals, affiliates and B2B outreach. Paid tests need the founder's approval and must pass the gate in `marketing/launch-plan.md` and `company/unit-economics.md`.
- **Outward-facing actions need the founder's approval.** That includes posting, emailing customers, spending money, publishing prices and changing legal text.
- Prices live in one place, `lib/brand.ts`. Keep `company/pricing.md` and the marketing copy consistent with it.

## Content
- The schema and validator are in `lib/content/types.ts` and `scripts/build-content.mjs`. Every course must pass `node scripts/build-content.mjs --only <slug>` with 0 errors.
- Follow `content/CONTENT_GUIDE.md`: outcome-titled lessons of 6–12 minutes, spoken-style narration of 40–110 words per slide, and accurate, durable guidance with no made-up prices or menu paths.
- Spread correct answers across option positions.

## Code
- `npm run typecheck`, `npm run build`. Server-only modules import `server-only`. Answers to quizzes and exams never go to the browser; grading happens in `lib/grading.ts` and the API routes.
- AI calls are in `lib/ai.ts` (Anthropic SDK). Learner text sent to the grader is untrusted, so keep the prompt-injection guard in place.
