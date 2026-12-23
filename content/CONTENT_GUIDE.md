# Wrenstep content guide

Wrenstep teaches **practical AI skills in short, hands-on lessons** to two audiences:

- **AI at Work** (`track: "work"`): non-coders such as marketers, operators, salespeople, managers, founders, recruiters and analysts. They want to save hours this week. No code, no jargon without a plain-English definition.
- **AI Builder** (`track: "builder"`): developers who want to ship AI features. They want real, runnable code (TypeScript first, Python where it's the norm), production patterns and honest trade-offs.

The promise on every page: **"Learn it in minutes. Use it today. Prove it with a certificate."**

## The quality bar

1. **Outcome first.** Every lesson ends with the learner having *done* something real: a prompt that works, a sheet that's analyzed, an API call that runs. Titles say the outcome ("Turn a messy meeting transcript into action items"), not the topic ("Summarization").
2. **Short.** Lessons run 6–12 minutes. One idea per lesson, taught well. Cut anything that doesn't serve the exercise.
3. **Concrete over abstract.** Use realistic, specific examples: a named fictional company, real-looking data, a before/after prompt. Avoid "foo/bar" and "Company X".
4. **Durable.** AI products change monthly. Teach transferable principles and name tools as examples ("in ChatGPT, Claude or Gemini…"). Don't state prices, exact menu paths, model rankings or features you aren't certain of. When a step depends on a specific UI, describe it generically ("open a new chat and attach the file") and add "menus move around; look for…".
5. **Honest.** Point out where AI fails: hallucinations, privacy, bias, over-trust. Every Work course touches on verification and data privacy at least once, briefly and practically.
6. **Original.** Write everything yourself. Don't embed or link third-party videos. You may link official documentation sparingly in the lesson body.
7. **Accurate code.** Builder code must be correct and minimal. Use the official SDKs (`@anthropic-ai/sdk`, `openai`, `pg`, `zod`, etc.). Use model IDs like `claude-sonnet-5-5` or `claude-haiku-5-5` for Anthropic examples, or read the model from an env var (`process.env.MODEL`). Show the installation command.

## Voice

Friendly, direct, a little energetic, never cutesy. Second person ("you"). Short paragraphs. Bold the one key phrase per section. No filler ("In today's fast-paced world…"). No hype ("revolutionary", "game-changing"). Use American English.

## File layout

```
content/courses/<course-slug>/course.json          # metadata, slides, exercises, quizzes, assessment
content/courses/<course-slug>/lessons/<lesson-slug>.md   # the written lesson (markdown)
```

The type definitions are in `lib/content/types.ts`. **Read them.** To validate one course, run:

```bash
node scripts/build-content.mjs --only <course-slug>
```

A drafted course that is still `"status": "soon"` is only checked in full with `--full` added to that command. Without it, missing slides, quizzes or exam questions go unnoticed.

Fix every ERROR. Treat warnings as strong suggestions.

## course.json fields

- `slug`: kebab-case; must equal the folder name.
- `track`: `"work"` or `"builder"`.
- `status`: `"live"`.
- `free`: `true` only for `ai-quickstart`.
- `title`: ≤ 60 characters, outcome-oriented.
- `subtitle`: one sentence.
- `level`: `"Beginner"`, `"Intermediate"` or `"Advanced"`.
- `outcomes`: 4–6 items, each starting with a verb ("Draft…", "Build…").
- `audience`: 3–5 items.
- `tools`: 2–6 items.
- `prerequisites`: optional, one sentence.
- `teacher`: copy it exactly from `content/CATALOG.md`.
- `seo`:
  - `title`: ≤ 60 characters, includes the main keyword.
  - `description`: 140–160 characters.
  - `keywords`: 5–8 realistic search phrases.
- `lessons`: **4–6** lessons.
  - `slug`, `title`, `minutes` (6–12), `summary`: one sentence starting "You'll…".
  - `slides`: 4–7 per lesson. The AI teacher narrates these in a slide player.
    - `title`: ≤ 8 words.
    - `points`: 0–4 bullets of ≤ 12 words each.
    - `code`: optional, ≤ 12 lines; a prompt or code snippet.
    - `narration`: **40–110 words**, written to be *spoken*, so use contractions and short sentences. No markdown, URLs, emoji or code in narration. It shouldn't just read the bullets aloud; it explains them.
    - The first slide hooks with the problem. The last slide sets up the exercise.
  - `exercise`:
    - `title`.
    - `instructions`: markdown with numbered steps. The learner does this in their own AI tool or editor in 5–10 minutes.
    - `template`: optional, a copyable prompt or code starter with `[BRACKETED]` placeholders.
    - `successCriteria`: 3–5 checkable statements.
  - `quiz`: 3–4 quick-check questions per lesson, of type `mcq`, `multi` or `numeric`. Test *application* ("Which prompt will…", "What's the best next step…"), not trivia. Distractors must be plausible and about as long and specific as the correct answer, so the longest option is never a giveaway (the validator warns when it is). Every question has an `explanation`.
- `assessment`: the certificate exam.
  - `passPercent`: 80.
  - `questions`: 10 scenario-based auto-graded questions covering every lesson.
  - `project`: a practical task. Fields:
    - `id`: `"project"`.
    - `type`: `"short"`.
    - `points`: 10.
    - `prompt`: describes a realistic scenario and asks the learner to paste their work. For example: "Paste the prompt you'd use and the output you got", or "Paste your function". Include enough detail that it's answerable in a text box.
    - `rubric`: 4–5 bullets the AI grader checks.
    - `modelAnswer`: an excellent sample answer.
    - `explanation`: one line.

Question IDs must be unique within a course. Use `l1q1`, `l1q2`… for lesson quizzes and `a1`…`a10` for the assessment.

### Example lesson object (abbreviated)

```json
{
  "slug": "the-5-part-prompt",
  "title": "Write prompts that work the first time",
  "minutes": 8,
  "summary": "You'll write prompts using a 5-part formula that gets usable output on the first try.",
  "slides": [
    {
      "title": "Why your prompts get mush",
      "points": ["Vague ask → generic answer", "The model can't read your mind"],
      "narration": "Here's the thing nobody tells you. When AI gives you a bland, generic answer, it's usually not the AI's fault. It's doing exactly what a smart stranger would do with a vague request: guessing. In the next eight minutes you'll learn a five-part formula that removes the guessing, and you'll use it on a real task from your own week."
    }
  ],
  "exercise": {
    "title": "Rewrite one real prompt",
    "instructions": "1. Pick a task you did with AI this week...\n2. ...",
    "template": "ROLE: You are [ROLE].\nTASK: ...",
    "successCriteria": ["All five parts are present", "The output needed no more than one follow-up"]
  },
  "quiz": [
    {
      "id": "l1q1",
      "type": "mcq",
      "prompt": "Which addition most improves this prompt: 'Write a LinkedIn post about our launch'?",
      "options": ["Adding 'please'", "Audience, goal, key facts and a format", "Asking it to be creative", "Using all caps"],
      "answer": 1,
      "explanation": "Context and a format remove the guessing."
    }
  ]
}
```

## Lesson body (`lessons/<slug>.md`)

**450–900 words.** Start with a 1–2 sentence hook paragraph, with **no h1 title**. Then use `##` sections. A typical shape:

- **The problem:** short, with a relatable scenario.
- **The technique:** steps, a framework or code.
- **A worked example:** before/after prompt, or full code with expected output. Use fenced code blocks; prompts go in ```text blocks.
- **Pitfalls:** 2–4 bullets.
- **Recap:** 3 bullets.

Close with one line: `**Next:** <what the next lesson does>`. Leave it out for the last lesson.

You may use tables, blockquotes, ordered lists and fenced code. Don't use raw HTML, images or embedded video.
