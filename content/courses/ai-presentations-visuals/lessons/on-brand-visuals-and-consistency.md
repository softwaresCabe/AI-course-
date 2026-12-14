One good image is easy. Ten images that look like they came from the same brand take a little system, and that system fits in a few lines of text you paste into every prompt.

## The problem: a deck that looks like a collage

Sam, a consultant, built a client proposal with AI images: a watercolor city on slide two, a glossy 3D robot on slide five, a stock-style photo on slide nine. Each was fine. Together they made a polished proposal look thrown together, and the client asked whether three different teams had worked on it.

## The technique: a reusable style block

Write the look down once, then paste it at the end of every image prompt. The subject changes; the style block doesn't.

```text
STYLE BLOCK
Medium: flat vector illustration, simple shapes, no gradients
Palette: deep purple #5B4BF5, amber #FFB020, off-white background
Lighting: none, flat color
Composition: one clear subject, generous empty space
Avoid: photorealism, text, logos, clutter, stock-photo poses
```

A few notes:

- **Medium** does the most work. "Documentary photo," "flat vector illustration" and "isometric 3D" produce very different families.
- **Hex codes** help, but image models follow colors loosely. Check results against your palette.
- **Avoid** is as important as include. Name the clichés you keep getting.

Store the block where your team can find it, alongside your logo and fonts.

## Use references, where allowed

Many image tools let you attach a reference image or save a style so new images match. This is the strongest consistency tool available, with one rule: **use your own approved assets** as references (a past campaign image you own, your brand illustrations). Don't upload another artist's portfolio or a competitor's ads to copy their look. It raises rights and ethics problems, and it makes your brand look like someone else's.

## Know when not to generate

| Visual | Best tool |
|---|---|
| Chart with real numbers | Spreadsheet or chart tool |
| Process or org diagram | Draft structure with a chat assistant, build in your slide tool |
| Mood, metaphor, illustration | Image generator with your style block |
| Product or team photo | Real photography |

Image models aren't reliable with exact numbers or readable text, so keep facts in tools built for facts. Building diagrams in your slide tool also keeps the text editable.

## Review the set together

Before you finish, lay every image side by side:

1. Was the **same style block** used each time?
2. Do **colors and mood** match?
3. Is anything **distracting or off-brand**?
4. Is each image **readable at the size it will appear**?

If one sticks out, regenerate it with the style block instead of patching it with filters.

## Worked example

Sam rewrote the proposal visuals with one style block: flat vector illustration, the client's two brand colors, off-white background, one subject per image, no text. The city, the robot and the photo became three illustrations of the same family. The revenue chart moved to a real chart built from the client's data. The second version took about twenty minutes to produce and was approved without comments on the visuals.

## Pitfalls

- **Rewriting the style each time.** Small wording changes drift the look; paste the exact block.
- **Generated charts.** Numbers in AI images are decoration, not data.
- **Borrowed styles.** Copying a living artist or competitor isn't a brand.

## Recap

- Write a **style block** (medium, palette, lighting, composition, avoid) and reuse it verbatim.
- Use **your own assets** as references, never someone else's work.
- Build **charts and diagrams in proper tools**, and review images **as a set**.

**Next:** you'll script, storyboard and assemble a short video with AI help.
