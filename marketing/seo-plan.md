# SEO plan

**Goal:** Make search a compounding, zero-cost acquisition channel. Rank for task-shaped queries ("how to use AI to…", "chatgpt prompts for…", "excel formula with AI", "what is RAG") and turn readers into free lesson starts and email signups.

**Our search advantage:** each course already contains specific, tested techniques with worked examples. Guides are the *written* version of a lesson's core idea, with the course as the natural next step. We don't publish thin AI-generated filler. Every guide must contain something a reader can copy and use, and must pass the content guide's quality bar (`content/CONTENT_GUIDE.md`).

**Durability rule (all page types):** no prices of third-party tools, no exact menu paths, no "best model" rankings. Name tools as examples. Add an "Updated <month year>" line in the page template and review the top 20 pages quarterly.

---

## 1. Keyword clusters

Volumes and difficulty aren't listed here on purpose. **Pull them from a keyword tool (and Search Console once we have data) before each sprint**, and reorder the backlog by (relevance × volume) ÷ difficulty. Intent codes: **I** = informational (learn), **C** = commercial investigation (compare, choose a course), **T** = transactional (sign up), **N** = navigational.

| # | Cluster | Example queries | Intent | Primary page type | Funnel course |
|---|---|---|---|---|---|
| 1 | **Prompting fundamentals** | how to write ai prompts, prompt formula, chatgpt prompt examples, few shot prompting, prompt template | I | Guide + prompt library | `prompting-that-works` |
| 2 | **AI for email and writing** | chatgpt prompts for email, ai email writer prompts, how to make ai write like me, rewrite email with ai, polite decline email | I | Guide + prompt library | `ai-writing-email` |
| 3 | **AI for spreadsheets** | chatgpt excel formulas, ai for google sheets, use ai to analyze csv, xlookup explained, clean data with ai | I | Guide + glossary (functions) | `ai-spreadsheets-data` |
| 4 | **AI for meetings and research** | ai meeting notes, meeting transcript to action items, summarize a long pdf with ai, ai research assistant verify sources | I | Guide + prompt library | `ai-meetings-research` |
| 5 | **AI for marketing** | ai for social media content, chatgpt prompts for marketing, voice of customer analysis ai, repurpose blog post with ai, ai seo brief | I | Guide + prompt library | `ai-marketing-content` |
| 6 | **AI safety and trust at work** | ai hallucinations, how to fact check chatgpt, is it safe to use chatgpt at work, what not to share with chatgpt, company ai policy template | I | Guide + glossary | `ai-quickstart` (free), `ai-safe-at-work` (waitlist) |
| 7 | **No-code automation** | automate tasks with ai, zapier ai workflow, n8n ai agent, ai email automation, what to automate first | I/C | Guide | `no-code-ai-automation` |
| 8 | **Custom assistants** | how to make a custom gpt, custom gpt instructions, claude projects, gemini gems, system prompt examples | I | Guide + prompt library | `custom-ai-assistants` |
| 9 | **AI coding** | claude.md, agents.md, ai code review checklist, test driven development with ai, how coding agents work | I | Guide | `ai-coding-assistants` |
| 10 | **LLM APIs** | llm structured output, json schema llm, zod llm validation, tool use / function calling tutorial, agent loop, prompt caching | I | Guide (code-heavy) | `llm-apis-101` |
| 11 | **LLM fundamentals** | what is a token, how do llms work, attention explained, temperature in llm, kv cache explained | I | Guide + glossary | `how-llms-work` |
| 12 | **RAG and retrieval** | what is rag, pgvector tutorial, rag chunking strategy, hybrid search postgres, reciprocal rank fusion | I | Guide (code-heavy) | `rag-pgvector` |
| 13 | **Agents and MCP** | how to build an ai agent, what is mcp, build mcp server typescript, prompt injection defense | I | Guide | `ai-agents-mcp` |
| 14 | **Evals** | llm evals, how to evaluate llm output, llm as a judge, eval driven development, red teaming llm | I | Guide | `evals-guardrails` |
| 15 | **Courses and certificates (commercial)** | ai course for beginners, ai certificate online, prompt engineering course, ai course for marketers, ai training for employees | C/T | Course pages + `/certificates` + `/teams` | All; Teams |
| 16 | **Brand** | wrenstep, wrenstep certificate, wrenstep review | N | Home, `/verify`, `/pricing` | n/a |

**Commercial-intent pages win on proof.** Course pages target cluster 15 with real lesson lists, sample exercises, the free lesson embedded, the certificate preview and FAQs. We don't publish "best AI courses" listicles ranking ourselves first; they read as biased and they age badly.

---

## 2. Page types

| Page type | URL pattern | Targets | Template must include | Indexing |
|---|---|---|---|---|
| **Course page** | `/courses/<slug>` | Commercial ("ai course for marketers", "<topic> course") | SEO title/description from `course.json`, outcomes, lesson list with minutes, the AI teacher (disclosed), free lesson 1 CTA, certificate preview, FAQ (5 Qs), "Related guides" (3) | Index |
| **Guide (article)** | `/guides/<slug>` | Informational how-to queries | 1,000–1,500 words, intro paragraph, `##` sections, at least 1 copyable prompt/code block, worked example, pitfalls, CTA to its `course`, "Updated" date, 3 related links | Index |
| **Glossary term** | `/glossary/<term>` | "what is X" definitions (token, RAG, hallucination, embedding, MCP, context window, few-shot…) | 150–400 words: a plain-English definition in the first sentence (for featured snippets), an example, "why it matters at work / in code", links to 1 guide + 1 course | Index |
| **Prompt library entry** | `/prompts/<slug>` | "chatgpt prompt for X" long-tail | The prompt in a copy block with [PLACEHOLDERS], when to use it, a filled example, the expected output shape, 1 variation, a link to the lesson that teaches the technique | Index |
| **Prompt library hub** | `/prompts` and `/prompts/<category>` | "chatgpt prompts for marketing/email/excel" | Categorized list, filters, short intros | Index |
| **Course hub** | `/courses`, `/courses/work`, `/courses/builder` | "ai courses", "ai courses for developers" | Catalog cards, free-tier explainer | Index |
| **Certificate hub** | `/certificates` | "ai certificate online", "verify certificate" | How certificates work (exam + project), a sample verify page, Add to LinkedIn | Index |
| **Certificate verify page** | `/verify/<id>` | n/a (privacy) | Learner name, course, date, skills, "earn this certificate" CTA | **noindex** by default; index only if the learner opts in to a public profile |
| **Teams** | `/teams` | "ai training for employees", "ai training for teams" | Rollout plan, dashboard screenshots, pricing, FAQ, pilot CTA | Index |
| **Coming-soon course** | `/courses/<slug>` (status: waitlist) | Demand validation for the 7 waitlist courses | Outline, "join waitlist", a related live course | Index once it has 300+ words of unique content; otherwise noindex |

**Technical checklist:** a unique `<title>` and meta description on every page (guides use their frontmatter); canonical URLs; XML sitemap including guides, glossary and prompts; `Article` structured data for guides, `Course` structured data for course pages, `FAQPage` only where the FAQ is visible; fast mobile pages; descriptive internal anchor text; no infinite tag pages; a 301 when a slug changes.

---

## 3. Internal linking rules

1. **Every guide links to its funnel course exactly twice:** once contextually in the body where the technique is mentioned, and once in the closing CTA paragraph (`[Course title](/courses/<slug>)`).
2. **Every guide links to 2–3 sibling guides or glossary terms** in the same cluster, with descriptive anchors ("how to fact-check AI answers", never "click here").
3. **Every course page lists 3 related guides** (auto-generated from guides whose `course` frontmatter matches, newest first) and links to the glossary terms used in its lessons.
4. **Glossary terms** link to the most relevant guide plus the course lesson that teaches the concept. Any guide that uses a glossary term links its *first* mention.
5. **Prompt library entries** link to the lesson that teaches the underlying technique (e.g. a "decline email" prompt links to `ai-writing-email`, and to `prompting-that-works` for the 5-part formula).
6. **Free first.** From informational pages, link to `ai-quickstart` or the course page (where lesson 1 is free). Never link informational content directly to `/pricing`.
7. **Cross-track links are allowed only when they help:** e.g. the Work "custom GPT" guide may link the Builder "structured output" guide for readers who want to go deeper.
8. **Hub-and-spoke per cluster:** the cluster's strongest guide is the hub (see "Hub" in the backlog). The other guides in the cluster link up to it, and the hub links down to all of them.
9. **No orphans.** Every new page gets at least 3 internal links pointing to it within a week of publishing (update older guides).
10. **Anchor variety:** don't use the exact same anchor text for a page more than about 3 times site-wide.

---

## 4. Editorial workflow (per guide, about 3–4 hours)

1. **Brief (20 min):** target keyword, secondary keywords, search intent, a look at what currently ranks (format, depth, gaps), our unique angle (worked example, framework, tested prompts), funnel course and lesson.
2. **Draft (90 min):** written by a person, who may use AI for outlining and editing. Every prompt and code sample is **run for real** before publishing.
3. **Fact and durability check (20 min):** no prices, no menu paths, no rankings; claims are hedged where they should be; code runs.
4. **Format check:** frontmatter (title ≤ 60 chars, description 140–160 chars, `course` slug valid), no H1, no raw HTML, no images; then `node scripts/build-content.mjs --check`.
5. **Publish + link:** add internal links from 3 older pages; share as a LinkedIn post and (where it fits) a 60-Second Skill.
6. **Review at 30/90 days:** Search Console queries → adjust the title and description, add a section answering queries we're getting impressions for.

**Cadence:** 2 guides/week for the first 90 days (G9–G30), then 2/week plus quarterly refreshes. Glossary: 5 terms/week from week 3. Prompt library: 10 prompts/week from week 3 (mostly drawn from lesson templates).

---

## 5. 50-article backlog

G1–G10 are written and live (`content/guides/`). Priority: **P1** = next 4 weeks, **P2** = weeks 5–8, **P3** = weeks 9–13+. "Hub" marks the cluster hub.

| # | Slug (proposed) | Working title | Target keyword | Intent | Cluster | Funnel course | Priority |
|---|---|---|---|---|---|---|---|
| G1 | `chatgpt-prompts-for-email` | ChatGPT Prompts for Email: 12 Templates That Work | chatgpt prompts for email | I | 2 (Hub) | ai-writing-email | ✅ Live |
| G2 | `how-to-write-ai-prompts` | How to Write AI Prompts: The 5-Part Formula | how to write ai prompts | I | 1 (Hub) | prompting-that-works | ✅ Live |
| G3 | `ai-meeting-notes-action-items` | Turn Meeting Transcripts into Action Items with AI | ai meeting notes | I | 4 (Hub) | ai-meetings-research | ✅ Live |
| G4 | `ai-spreadsheet-formulas` | Get Excel and Google Sheets Formulas from AI | chatgpt excel formulas | I | 3 (Hub) | ai-spreadsheets-data | ✅ Live |
| G5 | `how-to-fact-check-ai` | How to Fact-Check AI Answers (and Catch Hallucinations) | how to fact check ai | I | 6 (Hub) | ai-quickstart | ✅ Live |
| G6 | `claude-md-agents-md-guide` | CLAUDE.md and AGENTS.md: Context Files That Work | claude.md | I | 9 (Hub) | ai-coding-assistants | ✅ Live |
| G7 | `what-is-rag` | What Is RAG? A Practical Guide with Postgres | what is rag | I | 12 (Hub) | rag-pgvector | ✅ Live |
| G8 | `llm-structured-output-json` | Reliable JSON from LLMs: Schemas, Tools and Zod | llm structured output | I | 10 (Hub) | llm-apis-101 | ✅ Live |
| G9 | `what-not-to-share-with-ai-at-work` | What Not to Share with AI at Work (and What to Do Instead) | what not to share with chatgpt | I | 6 | ai-safe-at-work | ✅ Live |
| G10 | `few-shot-prompting-examples` | Few-Shot Prompting: Why Examples Beat Adjectives | few shot prompting | I | 1 | prompting-that-works | ✅ Live |
| G11 | `chat-with-pdf-ai` | How to Ask AI Questions About Your Own Documents | chat with pdf ai | I | 4 | ai-quickstart | Written, waiting for approval |
| G12 | `what-to-automate-with-ai` | What to Automate with AI First: The 3-Question Audit | automate tasks with ai | I | 7 (Hub) | no-code-ai-automation | Written, waiting for approval |
| G13 | `custom-gpt-instructions` | How to Write Custom GPT Instructions That Hold Up | custom gpt instructions | I | 8 (Hub) | custom-ai-assistants | P1 |
| G14 | `make-ai-write-like-you` | How to Make AI Write Like You (Style Guide Prompt) | make chatgpt write like me | I | 2 | ai-writing-email | P1 |
| G15 | `ai-for-social-media-content` | One Idea, 20 Posts: AI for Social Media Content | ai for social media content | I | 5 (Hub) | ai-marketing-content | P1 |
| G16 | `what-is-a-token-llm` | What Is a Token? How LLMs Read Text | what is a token in ai | I | 11 (Hub) | how-llms-work | P1 |
| G17 | `ai-code-review-checklist` | The AI Code Review Checklist for Pull Requests | ai code review checklist | I | 9 | ai-coding-assistants | P2 |
| G18 | `clean-data-with-ai` | Clean Messy Spreadsheet Data with AI | clean data with ai | I | 3 | ai-spreadsheets-data | P2 |
| G19 | `analyze-csv-with-ai` | Analyze a CSV with AI (and Verify the Results) | analyze csv with ai | I | 3 | ai-spreadsheets-data | P2 |
| G20 | `ai-agent-loop-tutorial` | The AI Agent Loop Explained (with TypeScript) | how to build an ai agent | I | 13 (Hub) | llm-apis-101 | P2 |
| G21 | `llm-evals-guide` | LLM Evals: A Practical Starter Guide | llm evals | I | 14 (Hub) | evals-guardrails | P2 |
| G22 | `prompt-injection-defense` | Prompt Injection: How to Defend AI Agents | prompt injection defense | I | 13 | ai-agents-mcp | P2 |
| G23 | `voice-of-customer-analysis-ai` | Voice-of-Customer Research with AI in 30 Minutes | voice of customer analysis | I | 5 | ai-marketing-content | P2 |
| G24 | `decline-email-template` | How to Say No in an Email (Templates + AI Prompt) | how to decline a request email | I | 2 | ai-writing-email | P2 |
| G25 | `summarize-long-documents-ai` | Summarize Long Documents with AI Without Losing What Matters | summarize long document ai | I | 4 | ai-meetings-research | P2 |
| G26 | `ai-decision-memo` | Write a Decision Memo with AI (That Argues Back) | decision memo template | I | 4 | ai-meetings-research | P2 |
| G27 | `pgvector-tutorial` | pgvector Tutorial: Vector Search in Postgres | pgvector tutorial | I | 12 | rag-pgvector | P2 |
| G28 | `hybrid-search-postgres` | Hybrid Search in Postgres: Full-Text + pgvector + RRF | hybrid search postgres | I | 12 | rag-pgvector | P2 |
| G29 | `what-is-mcp` | What Is MCP (Model Context Protocol)? A Builder's Guide | what is mcp | I | 13 | ai-agents-mcp | P2 |
| G30 | `ai-training-for-employees` | How to Roll Out AI Training for Your Team | ai training for employees | C | 15 | ai-quickstart → Teams | P2 |
| G31 | `prompt-caching-explained` | Prompt Caching Explained: Cheaper, Faster LLM Calls | prompt caching | I | 10 | llm-apis-101 | P3 |
| G32 | `llm-temperature-explained` | Temperature and Sampling in LLMs, Explained | llm temperature | I | 11 | how-llms-work | P3 |
| G33 | `rag-chunking-strategies` | RAG Chunking Strategies That Actually Work | rag chunking strategy | I | 12 | rag-pgvector | P3 |
| G34 | `llm-as-a-judge` | LLM-as-a-Judge: How to Calibrate an AI Grader | llm as a judge | I | 14 | evals-guardrails | P3 |
| G35 | `test-driven-development-ai` | Test-Driven Development with AI Coding Agents | tdd with ai | I | 9 | ai-coding-assistants | P3 |
| G36 | `ai-email-automation` | Auto-Sort and Draft Replies to Inbound Email with AI | ai email automation | I | 7 | no-code-ai-automation | P3 |
| G37 | `form-to-slack-ai-summary` | Form → AI Summary → Slack: A No-Code Workflow | ai workflow automation | I | 7 | no-code-ai-automation | P3 |
| G38 | `ai-landing-page-copy` | Landing Page Copy with AI You Can Actually A/B Test | ai landing page copy | I | 5 | ai-marketing-content | P3 |
| G39 | `repurpose-content-with-ai` | Turn One Blog Post into 10 Assets with AI | repurpose content with ai | I | 5 | ai-marketing-content | P3 |
| G40 | `ai-seo-brief` | SEO Briefs with AI That Don't Produce AI-Sounding Articles | ai seo content brief | I | 5 | ai-marketing-content | P3 |
| G41 | `ai-weekly-report-spreadsheet` | Build a Repeatable Weekly Report with AI | automated weekly report excel | I | 3 | ai-spreadsheets-data | P3 |
| G42 | `meeting-prep-with-ai` | Prep for Any Meeting in 10 Minutes with AI | meeting preparation | I | 4 | ai-meetings-research | P3 |
| G43 | `ai-prompt-library-template` | Build Your Personal AI Prompt Library | prompt library template | I | 1 | prompting-that-works | P3 |
| G44 | `how-coding-agents-work` | How AI Coding Agents Work: Context, Tools, Loops | how do ai coding agents work | I | 9 | ai-coding-assistants | P3 |
| G45 | `attention-mechanism-explained` | Attention in Transformers, Explained Intuitively | attention mechanism explained | I | 11 | how-llms-work | P3 |
| G46 | `company-ai-policy-template` | A Practical AI Use Policy Template for Small Teams | ai policy template | I/C | 6 | ai-quickstart → ai-safe-at-work (waitlist) | P3 |
| G47 | `ai-for-sales-prospecting` | AI for Sales Prospecting: Research and Personalize Faster | ai for sales prospecting | I | 15 | ai-sales-success (waitlist) → ai-writing-email | P3 |
| G48 | `ai-presentation-slides` | Make Better Slides Faster with AI | ai presentation maker | I | 15 | ai-presentations-visuals (waitlist) → ai-quickstart | P3 |
| G49 | `ai-roi-for-managers` | Measuring AI ROI on Your Team: A Manager's Guide | ai roi | I/C | 15 | ai-for-leaders (waitlist) → Teams | P3 |
| G50 | `daily-ai-habits-at-work` | 10 Daily AI Habits That Take Under 5 Minutes | how to use ai at work | I | 6 | ai-quickstart | P3 |

**Waitlist-course guides (G46–G49)** do double duty: they validate demand for coming-soon courses (track waitlist joins from each guide) and funnel to the closest live course meanwhile.

---

## 6. Measurement

- **Weekly (in the growth review):** new pages indexed, Search Console impressions/clicks by page, guide → free lesson start rate (`utm_campaign=seo-guide` on in-body CTA links), email signups from guides.
- **Monthly:** top 10 queries we get impressions for but rank on page 2 for (refresh candidates), and pages with high impressions but low CTR (rewrite the title and description).
- **Targets by Day 90 (planning assumptions; SEO is slow and new domains take time to earn trust):** 30 guides, 40 glossary terms and 100 prompts live; 50% of guides getting impressions; organic search ≥ 10% of free signups by the end of month 3, growing month over month after that.
