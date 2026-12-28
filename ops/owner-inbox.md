# Owner inbox

Drop requests and ideas here any time, or tell any Claude session "add this to the owner inbox". Every run reads this. Mark something **urgent** to have the next build run pick it up first.

## Open

- **Finish the Stripe billing settings** (Kevin, 2026-12-22: "need to be set up later"). Turn on renewal reminder emails and set them to 15 days: `ops/runbooks/billing.md`, "Going live". **The Terms in PR #50 already promise these reminders**, so do this before the first yearly plan is 45 days from renewing, and before opening the founding offer.
- **Move narration audio out of git into file storage** (Claude, after the full set is generated). About 14 MB per course, roughly 270 MB in total, makes the repo slow to clone. Pick free-tier storage at the hosting provider, upload `public/audio/`, point the lesson player at it, and keep `content/audio-manifest.json` as the index. Needs Kevin's OK if it costs anything.

## Done

- **Voice the remaining 18 courses**: done 2026-12-14, all 19 live courses narrated (PR #28).
