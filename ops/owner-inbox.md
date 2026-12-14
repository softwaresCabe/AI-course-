# Owner inbox

Drop requests and ideas here any time, or tell any Claude session "add this to the owner inbox". Every run reads this. Mark something **urgent** to have the next build run pick it up first.

## Open

- **Voice the remaining 18 courses** (Kevin, on his Mac; uses ElevenLabs credits). Check credits, then run `node scripts/gen-voice.mjs` with no flags: it skips slides already voiced. Voices are set in `.env.local` (WARM Matilda, BRIGHT Will, CALM Lily, CRISP Daniel; alternates in the 2026-12-14 thread). Then tell Claude to check and commit the audio in one PR. AI Quickstart is done (PR 26).
- **Move narration audio out of git into file storage** (Claude, after the full set is generated). About 14 MB per course, roughly 270 MB in total, makes the repo slow to clone. Pick free-tier storage at the hosting provider, upload `public/audio/`, point the lesson player at it, and keep `content/audio-manifest.json` as the index. Needs Kevin's OK if it costs anything.

## Done

- (empty)
