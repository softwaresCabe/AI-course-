# SkillSprint social playbook

**Goal:** Turn short, genuinely useful videos and posts into free-lesson starts, then email subscribers, then Pro members. Growth is 100% organic. We don't boost posts, run Spark Ads, or buy promoted posts. See "Paid ads policy" in `launch-plan.md`.

**North-star metric for social:** free lesson starts from social (tracked by UTM). Views and followers are diagnostics, not goals.

Related files: scripts in `short-video-scripts.md` (S01–S30), LinkedIn posts in `linkedin-posts.md` (L01–L20), schedule in `content-calendar-30d.md`.

---

## 1. Channel strategy

| Channel | Role in the funnel | Primary ICP | Content | Cadence (launch month) | Owner |
|---|---|---|---|---|---|
| **TikTok** | Reach and discovery; tests hooks fastest | W1, W3 | 60-Second Skills (Work-heavy), with 1 in 4 Builder | 1/day weekdays, plus 1 on Saturday | Video producer |
| **Instagram Reels** | Reach plus saves (carousels get saved for later) | W1, W2 | The same 60-Second Skills, plus 2 carousels/week | 1 Reel/day weekdays, 2 carousels/week | Video producer |
| **YouTube Shorts** | Durable search and suggested traffic; Shorts drive long-form discovery later | W1, B1 | Same videos. Titles written as searches ("How to write an Excel formula with AI") | 1/day weekdays | Video producer |
| **LinkedIn** | Trust, B2B, certificates and Teams leads; our highest-intent channel | W1, W2, W3, B2 | Text posts, document carousels, native video (repurposed 60-Second Skills), certificate stories | Company page 4×/week; founder 5×/week; teacher-series video 2×/week | Founder + Head of Growth |
| **X** | Builder audience, dev community, launch amplification | B1, B2 | Builder 60-Second Skills, code screenshots, short threads, replies to dev conversations | 1–2 posts/day plus 20 minutes of replies | Head of Growth |

**Priority if we're short on time:** LinkedIn > TikTok > YouTube Shorts > Reels > X. LinkedIn drives the certificate loop and Teams. TikTok is our hook-testing lab.

**Account setup checklist (Day 0):**
- [ ] Handles reserved on every platform (pending the brand-name decision; reserve backups too).
- [ ] Bio: "Practical AI skills in 10-minute lessons. Narrated by AI teachers. Free course ↓" plus the `/start` link.
- [ ] TikTok and Instagram set to business or creator accounts (for analytics). Use only commercially licensed sounds, or original audio. Business accounts can't use most trending music, and that's fine: our audio is the AI teacher's voice.
- [ ] YouTube channel with a Shorts playlist per course.
- [ ] LinkedIn company page, plus a "Showcase" section featuring the certificate verify page.
- [ ] `/start` link-in-bio page: the latest 12 videos by number ("#07 Say no without burning bridges → free lesson").

---

## 2. The "60-Second Skill" format

**Promise to the viewer:** In under 60 seconds you'll learn one thing you can use today, from an AI teacher who says up front that it's AI.

### Anatomy (45–60 seconds)

| Time | Beat | What's on screen | Rule |
|---|---|---|---|
| 0–2s | **Hook** | Big text with the outcome or the mistake, and the teacher avatar small in the corner | One line, no logo intro, no "Hey guys" |
| 2–8s | **Problem** | A screen recording of the bad result (generic AI mush, a broken formula) | Show, don't tell |
| 8–40s | **Skill** | Screen recording or animated slides of the technique, step by step. The prompt or code is on screen long enough to pause and screenshot it | Max 3 steps; every on-screen prompt is copyable |
| 40–52s | **Proof** | The after result next to the before | Real output from a real run, never faked |
| 52–60s | **CTA** | "The full lesson is free. It's #NN at the link in bio." | One CTA only |

**Faceless by design:** no human on camera. The visuals are screen recordings of ChatGPT, Claude, Gemini, Sheets or a code editor, animated slides in the teacher's color, and the persona avatar with an "AI teacher" tag.

**Tool-neutral rule:** When we show a specific AI app, the voiceover says "in ChatGPT, Claude or Gemini" unless the skill is tool-specific. Rotate which tool appears on screen so we're never seen as one vendor's channel. Never show menu paths as fact ("click Settings > Beta"); say "look for the attach button."

### Production workflow: lesson to posted (target 90 minutes per video, batched 5 at a time)

1. **Pick (5 min).** Choose a lesson from the course's `course.json`. Pick the single most "steal-able" moment: a prompt, formula, checklist or code pattern. Must pass the test: *could a viewer use this in the next 10 minutes without buying anything?*
2. **Script (15 min).** Use the template in `short-video-scripts.md`. Voiceover 110–150 words (≈ 45–60s at the synthetic voice's pace). Fact-check every claim against the lesson, run the prompt or code for real, and save the real output for the proof beat.
3. **Voice (5 min).** Generate narration with the course teacher's fixed voice profile. Use the same voice settings every time (store them in the shared drive as `voices/<teacher>.json`). Listen once at 1× for mispronunciations (SQL, pgvector, XLOOKUP) and fix them with phonetic respelling in the script.
4. **Visuals (30 min).**
   - Screen-record at 1080×1920 (or record at 16:9 and crop to a centered 9:16 with zoom). Make the browser zoom 150–175% so text reads on a phone.
   - Use only demo data: fictional company "Northwind Outfitters" (Work) or "Lumen Analytics" (Builder). **Never record real customer data, real email inboxes or API keys.** Blur the account avatar and email.
   - Animated slides: use the course color, one idea per slide, max 8 words.
5. **Edit (20 min).** Cut dead time from the recording and speed up the typing (no more than 2×, and say "sped up" on screen if it's a lot). Add burned-in captions: max 2 lines, high contrast, key phrase in the teacher color. Add the "AI teacher" tag (persistent, top corner). End card: "Full lesson free → link in bio, #NN."
6. **QA checklist (5 min).** Prompt and code readable on a phone at full screen? Claims accurate and durable (no prices, no "best model")? No real personal data? AI label toggled on? The CTA number matches the `/start` page?
7. **Post (10 min).** Upload natively to each platform (no cross-posted watermarks). Platform-specific caption from the script, plus the AI-content disclosure. Pin a comment with the full prompt as text (so people can copy it), and add `/start` to the YouTube Shorts description link where available.
8. **Log (2 min).** Add a row to the content tracker: ID, platform, URL, publish time, hook variant.

**Batching:** Script Monday, record and edit Tuesday–Wednesday (5 videos), schedule Thursday. Keep a buffer of at least 5 finished videos.

**Hook A/B:** For each video, render two versions that differ only in the first 2 seconds (hook text and first line). Post version A on TikTok and version B on Reels the same day. After 72 hours, the winning hook becomes the default for YouTube and the LinkedIn re-post.

---

## 3. Posting cadence and times

Starting points. Adjust after 2 weeks using each platform's audience-activity analytics.

| Platform | Weekly volume | Initial posting windows (audience local time) |
|---|---|---|
| TikTok | 6 | 7–9am, 12–1pm, or 7–9pm; test all three in week 1 |
| Reels | 5 + 2 carousels | 11am–1pm, 7–9pm |
| YouTube Shorts | 5 | 2–4pm (Shorts get picked up slower; consistency matters more than time) |
| LinkedIn (company) | 4 | Tue–Thu 8–10am |
| LinkedIn (founder) | 5 | Mon–Fri 7:30–9am |
| X | 7–10 | 9–11am ET, plus replies throughout the day |

**Sustainable floor** (if the team is stretched): 3 videos/week across all short-form platforms, 3 founder LinkedIn posts, 1 email. Consistency beats volume.

---

## 4. Hook formulas

Use these patterns, filled with *specific* outcomes. Each script in `short-video-scripts.md` uses one; the number in brackets is the formula.

1. **The mistake:** "You're writing prompts backwards." / "Stop asking AI to 'make it better.'"
2. **The specific outcome:** "Turn a 60-minute meeting transcript into 5 action items."
3. **The before/after:** Show the bad output for 1 second, then "Same AI. One change."
4. **The number:** "3 things to never paste into ChatGPT."
5. **The time box:** "Write any Excel formula in 20 seconds without knowing Excel."
6. **The insider:** "Senior engineers put this file in every repo." (only if true and specific)
7. **The question you're embarrassed to ask:** "What actually is a token?"
8. **The objection flip:** "AI isn't bad at math. You're asking it wrong."

**Hook rules:**
- Text on screen and the voiceover say the *same idea* in the first 2 seconds.
- No clickbait the video doesn't pay off within 50 seconds.
- No fear hooks ("AI is taking your job") and no money promises ("earn $5k").

---

## 5. CTA and funnel

```
60-Second Skill (free value)
   └─> "Full lesson free, #NN, link in bio"
        └─> /start (link hub, UTM-tagged per platform)
             └─> Free lesson page (/courses/<slug>, lesson 1 free) or the AI Quickstart course
                  └─> Account creation (email captured, which starts the welcome sequence)
                       └─> Lesson 2 paywall → Pro (annual promoted) / Founding Member
                            └─> Certificate → "Add to LinkedIn" → verify page → new visitors
```

**CTA rules:**
- **One CTA per video**, always to a free lesson, never straight to pricing. Social viewers aren't ready to buy. They are ready for a free lesson.
- Spoken CTA: "The full lesson is free. It's number [NN] at the link in bio."
- If the video's lesson is **not** lesson 1 of its course (so it's paywalled), the CTA points to lesson 1 of that course, or to the related free guide, and says "Start the course free." Never send someone from a free video to a paywall without warning.
- On LinkedIn and X, put the link in the post (test link-in-comment vs. in-post on LinkedIn over 2 weeks. Don't assume either is penalized; measure it).
- Never "comment X and I'll DM you": see platform rules below.

### UTM conventions

All lowercase, hyphens only, no spaces. Build every link from this table, and keep one shared sheet as the source of truth.

| Parameter | Values | Example |
|---|---|---|
| `utm_source` | `tiktok`, `instagram`, `youtube`, `linkedin`, `x`, `newsletter`, `reddit`, `producthunt`, `hackernews`, `partner-<name>`, `affiliate`, `certificate` | `utm_source=tiktok` |
| `utm_medium` | `social` (organic posts), `bio` (link-in-bio), `email`, `community`, `referral`, `affiliate`, `partner`, `cert-share` | `utm_medium=bio` |
| `utm_campaign` | `60s-skill`, `li-post`, `li-carousel`, `waitlist`, `launch`, `founding`, `onboarding`, `pro-convert`, `cert-loop`, `teams-nurture`, `winback`, `seo-guide` | `utm_campaign=60s-skill` |
| `utm_content` | The asset ID: `s01`–`s30` (scripts), `l01`–`l20` (LinkedIn posts), email IDs (`w1`, `c2`…), guide slugs | `utm_content=s07` |
| `utm_term` | Optional: hook variant (`hook-a`/`hook-b`) or teacher name | `utm_term=hook-b` |

**Examples:**
- TikTok bio hub: `/start?utm_source=tiktok&utm_medium=bio&utm_campaign=60s-skill`
- `/start` button for video S07: `/courses/ai-writing-email?utm_source=tiktok&utm_medium=bio&utm_campaign=60s-skill&utm_content=s07` (the `/start` page passes through `utm_source` from the hub visit)
- LinkedIn post L04: `/guides/chatgpt-prompts-for-email?utm_source=linkedin&utm_medium=social&utm_campaign=li-post&utm_content=l04`
- Certificate share: `/verify/<id>?utm_source=linkedin&utm_medium=cert-share&utm_campaign=cert-loop`

**Short links:** `/s/<id>` (e.g. `/s/s07`) redirects to the full UTM URL. Use it in captions and on-screen.

---

## 6. Community management

**Response SLA:** Reply to every genuine comment within 24 hours on weekdays (within 2 hours for the first 6 hours after posting, which is when replies help the most).

**Who replies:** A human on the growth team, as the brand account. AI teachers are characters in videos; **in comments we never pretend a persona is replying live.** If we use AI to draft replies, a human reviews every one before posting.

**Reply playbook:**

| Comment type | Response |
|---|---|
| "This worked!" / thanks | Thank them, ask what they used it on, and save it as social proof (with permission) |
| A question about the skill | Answer fully in the reply. Use the best questions as tomorrow's video ("Replying to @…") |
| "Is this AI?" | "Yes, our teachers are AI-generated (voice and avatar). The lessons are written and reviewed by our team. Happy to answer anything." |
| "AI slop" / hostility toward AI | Answer once, calmly, without arguing. Point to the concrete skill. Never delete criticism; hide only abuse |
| A correction (we got something wrong) | Thank them publicly, pin the correction, fix the lesson, and log it in the changelog. Being right matters more than looking right |
| "Which tool is best?" | Tool-neutral: "It depends on the task. This technique works in all the major assistants." |
| Spam, scams, harassment | Hide or delete and block. Report scams that impersonate us |
| Pricing questions | Give the facts briefly (free tier, Pro, the guarantee) and link `/pricing`. No hard sell in comments |
| Teams or B2B interest | Reply "We'd love to help, DMing you," then a DM with a calendar link. Log it in the CRM as a Teams lead |

**Community home:** a free learner community (Discord or Circle; decide in week 1) with channels per track, `#wins`, `#certificates`, `#prompt-library`. Pro members get a `#pro-office-hours` thread where a human answers weekly. The rules are posted and enforced: no self-promotion outside `#share-your-work`, no selling.

**Escalation:** A legal threat, a press inquiry, a data-privacy claim or a safety issue goes to the CEO within 1 hour. Don't reply publicly first.

---

## 7. Metrics and the weekly review ritual

### Metrics we track (weekly, per platform and per asset ID)

| Layer | Metric | Why |
|---|---|---|
| Attention | 2-second/3-second view rate (hook rate), average watch %, completion rate | Hook and pacing quality |
| Value | Saves, shares/sends, "copied the prompt" comments | The best proxy for "useful" |
| Click | Profile visits → link clicks; `/start` visits by `utm_source` | Funnel entry |
| Conversion | Free lesson starts and account signups by `utm_content` | The north star |
| Revenue | Pro/Founding conversions attributed (first-touch and last-touch) to social | Do it monthly; sample sizes are small weekly |
| Loop | Certificates earned, "Add to LinkedIn" clicks, verify-page visits from `utm_medium=cert-share` | The growth loop's health |

**Benchmarks:** set our own baselines after 2 weeks and judge each video against the **median of our last 20**, not against internet averages.

### Weekly review (Fridays, 45 minutes, Head of Growth + video producer + founder)

1. **Numbers (10 min):** The dashboard for last week vs. the prior 4-week median. Signups by source. Funnel conversion rates.
2. **Top 3 / bottom 3 (15 min):** For each, name *why*: the hook, the topic, the visual, the timing. Watch the first 5 seconds of each together.
3. **Hook A/B results (5 min):** Record the winners in the "hook bank" sheet.
4. **Comments and questions (5 min):** Pull the 5 best questions. They become next week's scripts.
5. **Decisions (10 min):** **Double down** (make 2 follow-ups on any topic above 2× median signups), **kill** (drop any format below 0.5× median for 3 videos in a row), **test** (one new thing per week: a format, posting time or teacher). Write the decisions in the log.

**Monthly:** Re-rank the courses by social-sourced signups and Pro conversions. Shift next month's script mix toward the top 3.

---

## 8. Platform rules and caveats

Platform policies change. **Re-read each platform's current community guidelines and AI-content rules at the start of every quarter**, and when one launches a new label or tool. Points as we understand them today:

**AI-generated content labels**
- **TikTok** requires labeling AI-generated content that shows realistic scenes or people, and offers an "AI-generated" content toggle when you post. **We switch it on for every video** that uses our AI teacher's voice or avatar, even when the avatar is stylized. Over-disclosing costs nothing.
- **YouTube** requires creators to disclose realistic altered or synthetic content (including synthetic voices that could be mistaken for real people) in the upload flow. **We disclose on every upload** and write "Narrated by an AI teacher" in the description.
- **Meta (Instagram/Facebook)** applies "AI info" labels and asks creators to disclose photorealistic AI video and realistic-sounding audio. **We use the AI label on every Reel.**
- **LinkedIn and X:** no single required toggle that we rely on. We state it in the post or caption: "Narrated by Theo, our AI teacher."
- Every caption includes a disclosure line, e.g. "🤖 Narrated by Iris, SkillSprint's AI teacher." The persona never claims to be human, never claims personal experiences ("when I was a marketer…"), and never imitates a real person's voice or likeness.

**No engagement bait** (it gets reach demoted and erodes trust):
- ❌ "Comment 'PROMPT' and I'll DM it to you" → ✅ put the prompt in a pinned comment or on screen.
- ❌ "Like if you agree / tag 3 friends / share to win."
- ❌ Engagement pods, buying followers, follow-for-follow, mass-tagging people who aren't in the post.
- ❌ Fake polls or questions asked only for comments.
- ✅ Real questions we'll use: "What task should we teach next?" (and then we make it).

**Other rules we follow**
- **Use only commercially licensed audio.** Our narration is our own synthetic voice; any background music comes from the platform's commercial library or a licensed source.
- **Screen recordings of third-party products** are fine for teaching, but don't imply endorsement or partnership, don't show competitors' paid content, and don't use logos as our thumbnails.
- **Giveaways and contests** (e.g. free Pro for a year) must follow each platform's promotion rules: official rules, no purchase required, eligibility and jurisdiction limits. Run them only with a written rules page.
- **Disclose partnerships:** any affiliate or partner content uses the platform's paid-partnership or branded-content tool and says "#ad" or "partner" in the caption, per FTC endorsement guidance.
- **Health, finance and legal topics:** we don't make videos that give medical, legal or investment advice, even if the skill is "use AI for…". Stay on work productivity and engineering.
- **Claims:** no "guaranteed," no income claims, no "certified" in a way that implies accreditation. Say "SkillSprint certificate," not "AI certification."
