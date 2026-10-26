export const FONT_IDS = ["mincho", "shippori", "gothic", "maru"] as const;
export const GUIDE_IDS = ["none", "frame", "cross", "tian", "mi"] as const;
export const PAPER_IDS = ["white", "cream", "sumi"] as const;
export const VIEW_IDS = ["one", "all"] as const;

export type FontId = (typeof FONT_IDS)[number];
export type GuideId = (typeof GUIDE_IDS)[number];
export type PaperId = (typeof PAPER_IDS)[number];
export type ViewId = (typeof VIEW_IDS)[number];

export const MAX_GRAPHEMES = 800;

const SPACE_CAPTIONS: Record<string, string> = {
  " ": "半角空白",
  "\u3000": "全角空白",
  "\n": "改行",
  "\r": "改行",
  "\r\n": "改行",
  "\t": "タブ",
  "\u00A0": "固定空白",
  "\u200B": "ゼロ幅空白",
};

export function splitGraphemes(input: string): string[] {
  if (input.length === 0) return [];
  const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
  return Array.from(segmenter.segment(input), (part) => part.segment);
}

export function formatCodePoints(grapheme: string): string {
  return Array.from(grapheme)
    .map((char) => {
      const code = char.codePointAt(0);
      if (code === undefined) return "";
      return `U+${code.toString(16).toUpperCase().padStart(4, "0")}`;
    })
    .filter(Boolean)
    .join(" ");
}

export function spaceCaption(grapheme: string): string | null {
  return SPACE_CAPTIONS[grapheme] ?? null;
}

export function stripSymbol(grapheme: string): string {
  const caption = spaceCaption(grapheme);
  if (!caption) return grapheme;
  if (caption === "改行") return "↵";
  return "␣";
}

export function isFontId(value: unknown): value is FontId {
  return typeof value === "string" && (FONT_IDS as readonly string[]).includes(value);
}

export function isGuideId(value: unknown): value is GuideId {
  return typeof value === "string" && (GUIDE_IDS as readonly string[]).includes(value);
}

export function isPaperId(value: unknown): value is PaperId {
  return typeof value === "string" && (PAPER_IDS as readonly string[]).includes(value);
}

export function isViewId(value: unknown): value is ViewId {
  return typeof value === "string" && (VIEW_IDS as readonly string[]).includes(value);
}

export function clampScale(value: unknown): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 60;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function clampWeight(value: unknown): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 400;
  const stepped = Math.round(value / 100) * 100;
  return Math.min(900, Math.max(200, stepped));
}
