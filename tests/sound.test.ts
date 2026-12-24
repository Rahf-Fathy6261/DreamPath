import { describe, expect, it } from "vitest";
import { pickVoice } from "@/utils/sound";

const voices = (...langs: string[]) => langs.map((lang) => ({ lang }));

describe("pickVoice", () => {
  it("prefers a Malaysian voice", () => {
    expect(pickVoice(voices("en-US", "en-MY", "ms-MY"), "en")?.lang).toBe("en-MY");
    expect(pickVoice(voices("id-ID", "ms-MY"), "ms")?.lang).toBe("ms-MY");
  });

  it("falls back to another voice of the same language", () => {
    expect(pickVoice(voices("fr-FR", "en_GB"), "en")?.lang).toBe("en_GB");
    expect(pickVoice(voices("en-US", "id-ID"), "ms")?.lang).toBe("id-ID");
  });

  it("returns null when the device has no voice for the language", () => {
    expect(pickVoice(voices("en-US", "zh-CN"), "ms")).toBeNull();
    expect(pickVoice([], "en")).toBeNull();
  });
});
