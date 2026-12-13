#!/usr/bin/env node
// Generates AI-teacher narration MP3s for every live lesson slide with ElevenLabs,
// writing public/audio/<course>/<lesson>/<n>.mp3 and content/audio-manifest.json.
// Without generated audio, the player falls back to the browser's built-in voice.
//
//   ELEVENLABS_API_KEY=...  node scripts/gen-voice.mjs [--only <course-slug>] [--force]
//
// Voice per teacher "voice" family, overridable with env vars ELEVENLABS_VOICE_WARM / _BRIGHT / _CALM / _CRISP.
// Pick voices you hold commercial rights to in your ElevenLabs voice library. Never clone a real person's voice.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const key = process.env.ELEVENLABS_API_KEY;
if (!key) {
  console.error('Set ELEVENLABS_API_KEY.');
  process.exit(1);
}
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const force = args.includes('--force');
const model = process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';
const voices = {
  warm: process.env.ELEVENLABS_VOICE_WARM,
  bright: process.env.ELEVENLABS_VOICE_BRIGHT,
  calm: process.env.ELEVENLABS_VOICE_CALM,
  crisp: process.env.ELEVENLABS_VOICE_CRISP,
};

const manifestFile = path.join(root, 'content/audio-manifest.json');
const hashFile = path.join(root, 'content/audio-hashes.json');
const manifest = new Set(fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : []);
const hashes = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile, 'utf8')) : {};

const coursesDir = path.join(root, 'content/courses');
let made = 0;
for (const slug of fs.readdirSync(coursesDir)) {
  if (only && slug !== only) continue;
  const file = path.join(coursesDir, slug, 'course.json');
  if (!fs.existsSync(file)) continue;
  const course = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (course.status !== 'live') continue;
  const voice = voices[course.teacher.voice];
  if (!voice) {
    console.error(`No voice ID for family "${course.teacher.voice}" (set ELEVENLABS_VOICE_${course.teacher.voice.toUpperCase()})`);
    process.exit(1);
  }
  for (const lesson of course.lessons) {
    const dir = path.join(root, 'public/audio', slug, lesson.slug);
    fs.mkdirSync(dir, { recursive: true });
    let ok = true;
    for (const [i, s] of lesson.slides.entries()) {
      const out = path.join(dir, `${i + 1}.mp3`);
      const id = `${slug}/${lesson.slug}/${i + 1}`;
      const h = crypto.createHash('sha1').update(voice + model + s.narration).digest('hex');
      if (!force && fs.existsSync(out) && hashes[id] === h) continue;
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
        body: JSON.stringify({ text: s.narration, model_id: model }),
      });
      if (!res.ok) {
        console.error(`✗ ${id}: ${res.status} ${await res.text()}`);
        ok = false;
        break;
      }
      fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
      hashes[id] = h;
      made++;
      console.log(`✓ ${id}`);
    }
    if (ok) manifest.add(`${slug}/${lesson.slug}`);
    else manifest.delete(`${slug}/${lesson.slug}`);
  }
}
fs.writeFileSync(manifestFile, JSON.stringify([...manifest].sort(), null, 2) + '\n');
fs.writeFileSync(hashFile, JSON.stringify(hashes, null, 2) + '\n');
console.log(`Generated ${made} clips. Run "npm run content" to pick up the manifest.`);
