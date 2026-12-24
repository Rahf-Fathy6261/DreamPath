// Records Dreamy's guide lines as MP3s with Microsoft's neural voices, through the free edge-tts
// tool (`pip install edge-tts`). Run after changing a guide line: node scripts/record-dreamy-voice.mjs
// Only fixed guide text is sent; never anything a student typed.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { copy } from "../src/content/i18n/sections/guide.ts";

// One female voice per language, so Dreamy sounds like one character (docs/research).
// Yasmin is slower than Ava, so she is sped up to match his pace (about 3.5 to 4 syllables a second).
const VOICES = {
  en: { voice: "en-US-AvaMultilingualNeural", rate: "+0%" },
  ms: { voice: "ms-MY-YasminNeural", rate: "+15%" },
};
const DIR = "public/audio/dreamy";
const MANIFEST = `${DIR}/manifest.json`;

mkdirSync(DIR, { recursive: true });
const recorded = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};

for (const [locale, { voice, rate }] of Object.entries(VOICES)) {
  for (const [id, text] of Object.entries(copy[locale].steps)) {
    if (id === "welcome") continue; // Dreamy asks about reading aloud first, so this line is never spoken
    const key = `${id}.${locale}`;
    if (recorded[key] === text && existsSync(`${DIR}/${key}.mp3`)) continue;
    const args = [
      "-m",
      "edge_tts",
      "--voice",
      voice,
      `--rate=${rate}`,
      "--text",
      text,
      "--write-media",
      `${DIR}/${key}.mp3`,
    ];
    // The voice service sometimes drops a request, so each line gets three tries.
    for (let attempt = 1; ; attempt++) {
      try {
        execFileSync("python", args, { stdio: "pipe" });
        break;
      } catch (error) {
        if (attempt === 3) throw error;
      }
    }
    recorded[key] = text;
    console.log(`recorded ${key}`);
  }
}

writeFileSync(MANIFEST, `${JSON.stringify(recorded, null, 2)}\n`);
