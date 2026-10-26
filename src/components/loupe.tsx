"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Copy, X } from "lucide-react";

import { GuideLines } from "@/components/guide-lines";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  clampScale,
  clampWeight,
  formatCodePoints,
  isFontId,
  isGuideId,
  isPaperId,
  isViewId,
  MAX_GRAPHEMES,
  spaceCaption,
  splitGraphemes,
  stripSymbol,
  type FontId,
  type GuideId,
  type PaperId,
  type ViewId,
} from "@/lib/glyphs";

const STORAGE_KEY = "moji-loupe.v1";

const FONTS: {
  id: FontId;
  label: string;
  family: string;
  css: string;
  note: string;
}[] = [
  {
    id: "mincho",
    label: "明朝",
    family: "Noto Serif JP",
    css: "var(--font-mincho), 'Yu Mincho', serif",
    note: "はねとはらいが残る。細部を見るときの基本です。",
  },
  {
    id: "shippori",
    label: "古典明朝",
    family: "Shippori Mincho",
    css: "var(--font-shippori), 'Yu Mincho', serif",
    note: "横線が細く、縦線が太い字形です。",
  },
  {
    id: "gothic",
    label: "ゴシック",
    family: "Noto Sans JP",
    css: "var(--font-gothic), 'WenQuanYi Micro Hei', sans-serif",
    note: "線の太さがそろっていて、骨格が見えます。",
  },
  {
    id: "maru",
    label: "丸ゴシック",
    family: "Zen Maru Gothic",
    css: "var(--font-maru), 'WenQuanYi Micro Hei', sans-serif",
    note: "角が丸く、線の終わりがやわらかい字形です。",
  },
];

const GUIDES: { id: GuideId; label: string }[] = [
  { id: "none", label: "なし" },
  { id: "frame", label: "枠" },
  { id: "cross", label: "十字" },
  { id: "tian", label: "田" },
  { id: "mi", label: "米" },
];

const PAPERS: {
  id: PaperId;
  label: string;
  background: string;
  ink: string;
  guide: string;
}[] = [
  {
    id: "white",
    label: "白",
    background: "#f7f7f5",
    ink: "#1a1a1a",
    guide: "rgba(190, 64, 58, 0.62)",
  },
  {
    id: "cream",
    label: "生成り",
    background: "#f4ecda",
    ink: "#221e18",
    guide: "rgba(176, 58, 48, 0.58)",
  },
  {
    id: "sumi",
    label: "墨",
    background: "#141414",
    ink: "#f3f0e8",
    guide: "rgba(226, 122, 116, 0.7)",
  },
];

const EXAMPLES = [
  { label: "永", text: "永", hint: "八法の基本" },
  { label: "鬱", text: "鬱", hint: "画が詰まる字" },
  { label: "薔薇", text: "薔薇", hint: "似た部品" },
];

type Settings = {
  text: string;
  font: FontId;
  weight: number;
  scale: number;
  guide: GuideId;
  paper: PaperId;
  view: ViewId;
};

const DEFAULTS: Settings = {
  text: "",
  font: "mincho",
  weight: 400,
  scale: 64,
  guide: "none",
  paper: "white",
  view: "one",
};

function readSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return DEFAULTS;
    const record = data as Record<string, unknown>;
    const text = typeof record.text === "string" ? record.text.slice(0, 20000) : "";
    return {
      text,
      font: isFontId(record.font) ? record.font : DEFAULTS.font,
      weight: clampWeight(record.weight),
      scale: clampScale(record.scale),
      guide: isGuideId(record.guide) ? record.guide : DEFAULTS.guide,
      paper: isPaperId(record.paper) ? record.paper : DEFAULTS.paper,
      view: isViewId(record.view) ? record.view : DEFAULTS.view,
    };
  } catch {
    return DEFAULTS;
  }
}

function sliderValue(value: number | readonly number[]): number {
  const next = Array.isArray(value) ? value[0] : value;
  return typeof next === "number" ? next : 0;
}

function glyphStyle(font: FontId, weight: number, size: string): CSSProperties {
  return {
    fontFamily: FONTS.find((item) => item.id === font)?.css ?? "serif",
    fontWeight: weight,
    fontSize: size,
    fontSynthesis: "none",
    fontKerning: "none",
    fontVariantLigatures: "none",
    lineHeight: 1,
  };
}

export function Loupe() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(() => readSettings().text);
  const [initialText] = useState(text);
  const [font, setFont] = useState<FontId>(() => readSettings().font);
  const [weight, setWeight] = useState(() => readSettings().weight);
  const [scale, setScale] = useState(() => readSettings().scale);
  const [guide, setGuide] = useState<GuideId>(() => readSettings().guide);
  const [paper, setPaper] = useState<PaperId>(() => readSettings().paper);
  const [view, setView] = useState<ViewId>(() => readSettings().view);
  const [index, setIndex] = useState(0);
  const [copyState, setCopyState] = useState<"idle" | "done" | "error">("idle");

  const allGraphemes = splitGraphemes(text);
  const graphemes = allGraphemes.slice(0, MAX_GRAPHEMES);
  const hiddenCount = allGraphemes.length - graphemes.length;
  const safeIndex = graphemes.length === 0 ? 0 : Math.min(index, graphemes.length - 1);
  const current = graphemes[safeIndex] ?? "";
  const caption = current ? spaceCaption(current) : null;
  const paperStyle = PAPERS.find((item) => item.id === paper) ?? PAPERS[0];
  const fontInfo = FONTS.find((item) => item.id === font) ?? FONTS[0];
  const focusSize = `${70 + Math.round(scale * 0.28)}cqmin`;
  const gridCell = 92 + Math.round(scale * 1.15);

  useEffect(() => {
    const payload: Settings = { text, font, weight, scale, guide, paper, view };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [text, font, weight, scale, guide, paper, view]);

  useEffect(() => {
    const chip = document.querySelector<HTMLElement>(`[data-char-index="${safeIndex}"]`);
    chip?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [safeIndex, view, graphemes.length]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (graphemes.length === 0) return;
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest("input, textarea, [data-slot=slider]")) return;
      if (target.closest("button") && !target.closest("[data-char-chip], [data-stage]")) {
        return;
      }
      event.preventDefault();
      setIndex((currentIndex) => {
        const last = graphemes.length - 1;
        const base = Math.min(currentIndex, last);
        if (event.key === "ArrowLeft") return Math.max(0, base - 1);
        return Math.min(last, base + 1);
      });
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [graphemes.length]);

  function applyText(next: string) {
    setText(next);
    setIndex(0);
    setCopyState("idle");
    if (inputRef.current) inputRef.current.value = next;
  }

  async function copyCurrent() {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current);
      setCopyState("done");
    } catch {
      setCopyState("error");
    }
    window.setTimeout(() => setCopyState("idle"), 1600);
  }

  const copyLabel =
    copyState === "done" ? "コピーしました" : copyState === "error" ? "コピーできませんでした" : "この字をコピー";

  return (
    <div className="min-h-full bg-[#e6dfd1] text-[#1c1915]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-8">
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1.5 bg-[#c23b3b]" aria-hidden />
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">文字ルーペ</h1>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-[#5e574e] sm:text-base">
            入力した文字を大きく表示します。はね、はらい、線の交わりを、書体を替えながら確かめられます。
          </p>
        </header>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Label htmlFor="source">表示する文字</Label>
            <Input
              id="source"
              ref={inputRef}
              defaultValue={initialText}
              placeholder="確かめたい文字。例: 薔薇、囁、鬱"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="h-12 bg-white/80 px-3 text-lg md:text-lg"
              onChange={(event) => {
                setText(event.target.value);
                setCopyState("idle");
              }}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-12 w-fit bg-white/70"
            disabled={text.length === 0}
            onClick={() => {
              applyText("");
              inputRef.current?.focus();
            }}
          >
            <X />
            消す
          </Button>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
          <aside className="order-2 flex flex-col gap-5 lg:order-1">
            <ControlGroup label="見方">
              <ToggleGroup
                variant="outline"
                spacing={0}
                className="w-full"
                value={[view]}
                onValueChange={(values) => {
                  const next = values[0];
                  if (isViewId(next)) setView(next);
                }}
              >
                <ToggleGroupItem value="one" className="flex-1 aria-pressed:bg-[#1c1915] aria-pressed:text-[#f6f1e7]">
                  一字
                </ToggleGroupItem>
                <ToggleGroupItem value="all" className="flex-1 aria-pressed:bg-[#1c1915] aria-pressed:text-[#f6f1e7]">
                  一覧
                </ToggleGroupItem>
              </ToggleGroup>
            </ControlGroup>

            <ControlGroup label="書体">
              <ToggleGroup
                variant="outline"
                spacing={0}
                className="grid w-full grid-cols-2"
                value={[font]}
                onValueChange={(values) => {
                  const next = values[0];
                  if (isFontId(next)) setFont(next);
                }}
              >
                {FONTS.map((item) => (
                  <ToggleGroupItem
                    key={item.id}
                    value={item.id}
                    className="aria-pressed:bg-[#1c1915] aria-pressed:text-[#f6f1e7]"
                  >
                    {item.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <p className="text-xs leading-5 text-[#6b645b]">{fontInfo.note}</p>
            </ControlGroup>

            <ControlGroup label="太さ">
              <div className="flex items-center justify-between text-xs text-[#6b645b]">
                <span>細い</span>
                <span className="tabular-nums">{weight}</span>
                <span>太い</span>
              </div>
              <Slider
                aria-label="太さ"
                min={200}
                max={900}
                step={100}
                value={[weight]}
                onValueChange={(value) => setWeight(clampWeight(sliderValue(value)))}
              />
            </ControlGroup>

            <ControlGroup label="大きさ">
              <Slider
                aria-label="大きさ"
                min={0}
                max={100}
                step={1}
                value={[scale]}
                onValueChange={(value) => setScale(clampScale(sliderValue(value)))}
              />
            </ControlGroup>

            <ControlGroup label="ガイド">
              <ToggleGroup
                variant="outline"
                spacing={0}
                className="grid w-full grid-cols-5"
                value={[guide]}
                onValueChange={(values) => {
                  const next = values[0];
                  if (isGuideId(next)) setGuide(next);
                }}
              >
                {GUIDES.map((item) => (
                  <ToggleGroupItem
                    key={item.id}
                    value={item.id}
                    className="px-0 aria-pressed:bg-[#1c1915] aria-pressed:text-[#f6f1e7]"
                  >
                    {item.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {guide === "none" ? (
                <p className="text-xs leading-5 text-[#6b645b]">線を足すと、字の中心と外枠が分かります。</p>
              ) : (
                <p className="text-xs leading-5 text-[#6b645b]">
                  枠はフォントの仮想ボディです。画が枠の外に出る字もあります。
                </p>
              )}
            </ControlGroup>

            <ControlGroup label="下地">
              <ToggleGroup
                variant="outline"
                spacing={0}
                className="grid w-full grid-cols-3"
                value={[paper]}
                onValueChange={(values) => {
                  const next = values[0];
                  if (isPaperId(next)) setPaper(next);
                }}
              >
                {PAPERS.map((item) => (
                  <ToggleGroupItem
                    key={item.id}
                    value={item.id}
                    className="aria-pressed:bg-[#1c1915] aria-pressed:text-[#f6f1e7]"
                  >
                    {item.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </ControlGroup>
          </aside>

          <section className="order-1 flex min-w-0 flex-col gap-4 lg:order-2">
            {graphemes.length === 0 ? (
              <EmptyStage
                paper={paperStyle}
                onPick={(sample) => {
                  applyText(sample);
                  inputRef.current?.focus();
                }}
              />
            ) : view === "one" ? (
              <FocusStage
                character={current}
                caption={caption}
                index={safeIndex}
                total={graphemes.length}
                font={font}
                fontFamilyName={fontInfo.family}
                weight={weight}
                guide={guide}
                paper={paperStyle}
                focusSize={focusSize}
                copyLabel={copyLabel}
                onPrevious={() => setIndex((value) => Math.max(0, Math.min(value, graphemes.length - 1) - 1))}
                onNext={() =>
                  setIndex((value) => Math.min(graphemes.length - 1, Math.min(value, graphemes.length - 1) + 1))
                }
                onCopy={() => void copyCurrent()}
              />
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-[#5e574e]">
                  {graphemes.length}字を並べています。一字を押すと、その字を大きく開きます。
                </p>
                <div
                  className="grid gap-2"
                  style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${gridCell}px, 1fr))` }}
                >
                  {graphemes.map((grapheme, glyphIndex) => {
                    const cellCaption = spaceCaption(grapheme);
                    return (
                      <button
                        key={`${glyphIndex}-${grapheme}`}
                        type="button"
                        data-char-chip
                        className="relative aspect-square overflow-hidden rounded-xl shadow-[0_16px_40px_-28px_rgba(40,28,16,0.7)] outline-none focus-visible:ring-3 focus-visible:ring-[#1c1915]/40"
                        style={{
                          background: paperStyle.background,
                          color: paperStyle.guide,
                          containerType: "size",
                        }}
                        onClick={() => {
                          setIndex(glyphIndex);
                          setView("one");
                        }}
                      >
                        <GuideLines kind={guide} />
                        <span
                          className="absolute inset-0 flex items-center justify-center"
                          style={{
                            ...glyphStyle(font, weight, cellCaption ? "22cqmin" : "74cqmin"),
                            color: paperStyle.ink,
                          }}
                        >
                          {cellCaption ?? grapheme}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {hiddenCount > 0 ? (
              <p className="text-sm text-[#7a3b32]">
                先頭 {MAX_GRAPHEMES} 字だけ表示しています。うしろ {hiddenCount} 字は入力欄に残っています。
              </p>
            ) : null}

            {view === "one" && graphemes.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {graphemes.map((grapheme, glyphIndex) => {
                  const selected = glyphIndex === safeIndex;
                  return (
                    <button
                      key={`${glyphIndex}-${grapheme}`}
                      type="button"
                      data-char-chip
                      data-char-index={glyphIndex}
                      aria-pressed={selected}
                      className={`grid size-14 shrink-0 place-items-center rounded-lg border text-2xl outline-none focus-visible:ring-3 focus-visible:ring-[#1c1915]/30 ${
                        selected
                          ? "border-[#1c1915] bg-[#1c1915] text-[#f6f1e7]"
                          : "border-[#d9d0c2] bg-white/70 text-[#1c1915]"
                      }`}
                      style={glyphStyle(font, weight, "1.6rem")}
                      onClick={() => setIndex(glyphIndex)}
                    >
                      {stripSymbol(grapheme)}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {current && view === "one" ? (
              <div className="flex flex-col gap-2">
                <h2 className="text-sm font-medium text-[#5e574e]">同じ字を書体だけで比べる</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {FONTS.map((item) => {
                    const selected = item.id === font;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 outline-none focus-visible:ring-3 focus-visible:ring-[#1c1915]/30 ${
                          selected ? "border-[#1c1915] bg-white" : "border-transparent bg-white/45"
                        }`}
                        style={{ color: paper === "sumi" ? "#1c1915" : paperStyle.ink }}
                        onClick={() => setFont(item.id)}
                      >
                        <span
                          style={{
                            ...glyphStyle(item.id, weight, caption ? "1rem" : "3.25rem"),
                            color: "#1c1915",
                          }}
                        >
                          {caption ?? current}
                        </span>
                        <span className="text-xs text-[#5e574e]" style={{ fontFamily: "inherit", fontWeight: 500 }}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

function ControlGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function EmptyStage({
  paper,
  onPick,
}: {
  paper: (typeof PAPERS)[number];
  onPick: (text: string) => void;
}) {
  return (
    <div
      className="mx-auto flex aspect-square w-full max-w-[min(100%,72vh)] flex-col items-start justify-end gap-4 rounded-2xl p-6 shadow-[0_24px_60px_-32px_rgba(40,28,16,0.65)] sm:p-8"
      style={{ background: paper.background, color: paper.ink }}
    >
      <p className="text-sm tracking-wide" style={{ color: paper.guide }}>
        まだ文字がありません
      </p>
      <p className="max-w-sm text-lg leading-8 sm:text-xl">
        上の欄に文字を入れると、ここに大きく出ます。
      </p>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((example) => (
          <Button
            key={example.text}
            type="button"
            variant="outline"
            className="h-10 bg-white/80 text-[#1c1915]"
            onClick={() => onPick(example.text)}
          >
            {example.label}
            <span className="text-xs font-normal text-[#6b645b]">{example.hint}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

function FocusStage({
  character,
  caption,
  index,
  total,
  font,
  fontFamilyName,
  weight,
  guide,
  paper,
  focusSize,
  copyLabel,
  onPrevious,
  onNext,
  onCopy,
}: {
  character: string;
  caption: string | null;
  index: number;
  total: number;
  font: FontId;
  fontFamilyName: string;
  weight: number;
  guide: GuideId;
  paper: (typeof PAPERS)[number];
  focusSize: string;
  copyLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  onCopy: () => void;
}) {
  const label = caption
    ? `${caption}、${formatCodePoints(character)}`
    : `${character}、${formatCodePoints(character)}`;

  return (
    <div className="flex flex-col gap-3">
      <div
        data-stage
        tabIndex={0}
        role="img"
        aria-label={label}
        className="relative mx-auto aspect-square w-full max-w-[min(100%,72vh)] overflow-hidden rounded-2xl shadow-[0_24px_60px_-32px_rgba(40,28,16,0.65)] outline-none focus-visible:ring-3 focus-visible:ring-[#1c1915]/30"
        style={{ background: paper.background, color: paper.guide }}
      >
        <div className="absolute inset-[5%]">
          <div className="relative size-full" style={{ containerType: "size" }}>
            <GuideLines kind={guide} />
            <span
              className="absolute inset-0 flex items-center justify-center"
              style={{
                ...glyphStyle(font, weight, caption ? "18cqmin" : focusSize),
                color: paper.ink,
              }}
            >
              {caption ?? character}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#5e574e]">
          <span className="tabular-nums">
            {index + 1} / {total}
          </span>
          <span className="px-2 text-[#c8bfb1]">/</span>
          <span>{fontFamilyName}</span>
          <span className="px-2 text-[#c8bfb1]">/</span>
          <span className="tabular-nums">{weight}</span>
          <span className="px-2 text-[#c8bfb1]">/</span>
          <span className="tabular-nums">{formatCodePoints(character)}</span>
          {caption ? (
            <>
              <span className="px-2 text-[#c8bfb1]">/</span>
              <span>{caption}</span>
            </>
          ) : null}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="bg-white/80"
            aria-label="前の字"
            disabled={index === 0}
            onClick={onPrevious}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="bg-white/80"
            aria-label="次の字"
            disabled={index === total - 1}
            onClick={onNext}
          >
            <ChevronRight />
          </Button>
          <Button type="button" variant="outline" className="bg-white/80" onClick={onCopy}>
            <Copy />
            {copyLabel}
          </Button>
        </div>
      </div>
      {total > 1 ? (
        <p className="text-xs text-[#6b645b]">
          ← → で前後の字へ移動します。入力欄にいるときは、文字の移動に使いません。
        </p>
      ) : null}
    </div>
  );
}
