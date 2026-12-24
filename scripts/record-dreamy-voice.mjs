// Records Dreamy's guide lines as MP3s with ElevenLabs. Free plan: non-commercial use, credited to
// elevenlabs.io under Dreamy's voice note. Needs ELEVENLABS_API_KEY in .env.local. Run after changing
// a guide line: node --env-file-if-exists=.env.local scripts/record-dreamy-voice.mjs
// Only fixed guide text is sent; never anything a student typed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { copy } from "../src/content/i18n/sections/guide.ts";

const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) throw new Error("Add ELEVENLABS_API_KEY to .env.local first.");
const API = "https://api.elevenlabs.io/v1";
// One young, playful voice for both languages, so Dreamy sounds like one character: Jessica, one of
// ElevenLabs' built-in voices. Her fixed ID means the key needs only text-to-speech access.
const VOICE_NAME = "Jessica";
const VOICE_ID = "cgSgspJ2msm6clMCkdW9";
const MODEL = "eleven_v3"; // Reads tone cues such as [excited] without saying them
// Dreamy's mood on each step, matching his face in src/features/guide/steps.ts.
const TONE = {
  career: "[warmly]",
  explore: "[curious]",
  practice: "[excited]",
  leaderboard: "[teasing]",
  profile: "[encouraging]",
  settings: "[playfully]",
  finish: "[cheerfully]",
};
const DIR = "public/audio/dreamy";
const MANIFEST = `${DIR}/manifest.json`;
const SOURCE = `${MODEL}/${VOICE_NAME}`;

mkdirSync(DIR, { recursive: true });
const old = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
// A different voice or model means every line is recorded again.
const recorded = old.source === SOURCE ? old : { source: SOURCE };

for (const locale of ["en", "ms"]) {
  for (const [id, text] of Object.entries(copy[locale].steps)) {
    if (id === "welcome") continue; // Dreamy asks about reading aloud first, so this line is never spoken
    const key = `${id}.${locale}`;
    if (recorded[key] === text && existsSync(`${DIR}/${key}.mp3`)) continue;
    const spoken = await fetch(`${API}/text-to-speech/${VOICE_ID}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ text: `${TONE[id]} ${text}`, model_id: MODEL }),
    });
    if (!spoken.ok) throw new Error(`${key} failed: ${spoken.status} ${await spoken.text()}`);
    writeFileSync(`${DIR}/${key}.mp3`, Buffer.from(await spoken.arrayBuffer()));
    recorded[key] = text;
    // Saved after every line, so a stopped run keeps what it already recorded.
    writeFileSync(MANIFEST, `${JSON.stringify(recorded, null, 2)}\n`);
    console.log(`recorded ${key}`);
  }
}
