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

describe("pickVoice prefers voices that sound human", () => {
  const named = (...list: [string, string][]) => list.map(([name, lang]) => ({ name, lang }));

  it("takes a natural voice over a robotic one of the same language", () => {
    const list = named(
      ["Microsoft David - English (United States)", "en-US"],
      ["Microsoft Emma Online (Natural) - English (United States)", "en-US"],
      ["Microsoft Zira - English (United States)", "en-US"]
    );
    expect(pickVoice(list, "en")?.name).toContain("Emma Online");
  });

  it("takes any natural English voice over a robotic Malaysian English one", () => {
    const list = named(
      ["Microsoft Rizwan - English (Malaysia)", "en-MY"],
      ["Google UK English Female", "en-GB"]
    );
    expect(pickVoice(list, "en")?.name).toBe("Google UK English Female");
  });

  it("keeps Malay over a natural Indonesian voice", () => {
    const list = named(
      ["Microsoft Gadis Online (Natural) - Indonesian", "id-ID"],
      ["Microsoft Malay", "ms-MY"]
    );
    expect(pickVoice(list, "ms")?.lang).toBe("ms-MY");
  });

  it("prefers Dreamy's own voices, Emma and Yasmin, among natural ones", () => {
    const list = named(
      ["Microsoft Osman Online (Natural) - Malay (Malaysia)", "ms-MY"],
      ["Microsoft Yasmin Online (Natural) - Malay (Malaysia)", "ms-MY"]
    );
    expect(pickVoice(list, "ms")?.name).toContain("Yasmin");
  });
});
