import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { copy } from "@/content/i18n/sections/guide";
import { cleanCut, placeGroup } from "@/features/guide/place";
import { GUIDE_STEPS, LAST_STEP, clampStep, partProgress, partStart } from "@/features/guide/steps";
import { charsSpoken, cueTarget } from "@/features/guide/sync";

describe("Dreamy's guide", () => {
  it("has 8 steps in 3 parts, starting and ending on Home", () => {
    expect(GUIDE_STEPS).toHaveLength(8);
    expect(GUIDE_STEPS.map((s) => s.part)).toEqual([0, 0, 0, 1, 1, 2, 2, 2]);
    expect(GUIDE_STEPS[0].route).toBe("/");
    expect(GUIDE_STEPS[LAST_STEP].route).toBe("/");
  });

  it("keeps step numbers inside the guide", () => {
    expect(clampStep(-3)).toBe(0);
    expect(clampStep(99)).toBe(7);
    expect(clampStep(4)).toBe(4);
  });

  it("resumes a paused guide at the start of its part", () => {
    expect(partStart(2)).toBe(0);
    expect(partStart(4)).toBe(3);
    expect(partStart(7)).toBe(5);
  });

  it("counts progress inside the current part", () => {
    expect(partProgress(0)).toEqual({ part: 0, index: 0, total: 3 });
    expect(partProgress(4)).toEqual({ part: 1, index: 1, total: 2 });
    expect(partProgress(7)).toEqual({ part: 2, index: 2, total: 3 });
  });

  it("has a line for every step in both languages", () => {
    for (const locale of ["en", "ms"] as const) {
      for (const step of GUIDE_STEPS) expect(copy[locale].steps[step.id]).not.toBe("");
      expect(copy[locale].parts).toHaveLength(3);
    }
  });
});

describe("placeGroup", () => {
  const size = { w: 500, h: 240 };
  const view = { w: 1280, h: 800 };

  it("centres Dreamy when nothing is lit", () => {
    expect(placeGroup(null, size, view)).toEqual({ x: 390, y: 280 });
  });

  it("puts Dreamy below a feature near the top", () => {
    expect(placeGroup({ x: 300, y: 80, w: 400, h: 200 }, size, view)).toEqual({ x: 300, y: 298 });
  });

  it("puts Dreamy above a feature near the bottom", () => {
    expect(placeGroup({ x: 300, y: 500, w: 400, h: 250 }, size, view)).toEqual({ x: 300, y: 242 });
  });

  it("goes beside a tall feature, and never off screen", () => {
    expect(placeGroup({ x: 40, y: 20, w: 500, h: 760 }, size, view)).toEqual({ x: 558, y: 20 });
    const tooBig = placeGroup({ x: 0, y: 0, w: 1280, h: 800 }, size, view);
    expect(tooBig).toEqual({ x: 768, y: 548 });
  });
});

describe("Dreamy's recorded voice", () => {
  // The MP3s must say exactly what the bubble shows; re-run scripts/record-dreamy-voice.mjs after edits.
  it("has a recording for every spoken line, matching the current text", () => {
    const dir = "public/audio/dreamy";
    const recorded = JSON.parse(readFileSync(`${dir}/manifest.json`, "utf8")) as Record<
      string,
      string
    >;
    for (const locale of ["en", "ms"] as const) {
      for (const step of GUIDE_STEPS.slice(1)) {
        const key = `${step.id}.${locale}`;
        expect(recorded[key], key).toBe(copy[locale].steps[step.id]);
        expect(existsSync(`${dir}/${key}.mp3`), key).toBe(true);
      }
    }
  });
});

describe("cleanCut", () => {
  // Like the career banner: title and subtitle on the left, buttons below; stat cards on the right.
  const parts = [
    { top: 100, bottom: 160 }, // title
    { top: 170, bottom: 200 }, // subtitle
    { top: 230, bottom: 280 }, // buttons
    { top: 80, bottom: 180 }, // XP card
    { top: 190, bottom: 210 }, // salary card
    { top: 220, bottom: 330 }, // activities card, too low
  ];

  it("ends the light where it slices nothing, not through the buttons", () => {
    // The limit (260) falls inside the buttons; the lowest clean edge is under the salary card.
    expect(cleanCut(parts, 260, 5)).toBe(210);
  });

  it("leaves room for the glow under the cut", () => {
    const lines = [
      { top: 0, bottom: 50 },
      { top: 55, bottom: 100 },
    ];
    // 4px of glow under the first line clears the second; 10px would touch it.
    expect(cleanCut(lines, 80, 4)).toBe(50);
    expect(cleanCut(lines, 80, 10)).toBeNull();
  });

  it("gives up when every edge slices something", () => {
    expect(cleanCut(parts, 150, 10)).toBeNull();
  });
});

describe("Dreamy's voice sync", () => {
  const line = "Hi. Go now";
  it("shows nothing before he speaks and everything once he is done", () => {
    expect(charsSpoken(line, 0)).toBe(0);
    expect(charsSpoken(line, 1)).toBe(line.length);
  });
  it("holds the text still during the pause after a full stop", () => {
    // 10 letters plus an 8-letter pause: 18 parts. The pause runs from part 3 to part 11.
    expect(charsSpoken(line, 4 / 18)).toBe(2);
    expect(charsSpoken(line, 10 / 18)).toBe(2);
    expect(charsSpoken(line, 12 / 18)).toBe(4);
  });
  it("moves the light on as each cue word is reached, and every cue is in its line", () => {
    const practice = copy.en.steps.practice;
    expect(cueTarget(practice, copy.en.cues.practice ?? [], 0)).toBe(0);
    expect(cueTarget(practice, copy.en.cues.practice ?? [], practice.indexOf("quiz"))).toBe(1);
    expect(cueTarget(practice, copy.en.cues.practice ?? [], practice.length)).toBe(2);
    for (const locale of ["en", "ms"] as const) {
      for (const [id, cues] of Object.entries(copy[locale].cues)) {
        const step = GUIDE_STEPS.find((s) => s.id === id);
        expect(cues).toHaveLength((step?.targets.length ?? 0) - 1);
        for (const cue of cues)
          expect(copy[locale].steps[id as keyof typeof copy.en.steps]).toContain(cue);
      }
    }
  });
});
