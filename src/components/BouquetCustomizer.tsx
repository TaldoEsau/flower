"use client";

import { useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { GiftPlanner } from "@/components/GiftPlanner";
import { MusicPlayer } from "@/components/MusicPlayer";
import { rampPreviewColor } from "@/lib/bouquet/geometry";
import { BOUQUET_PRESETS } from "@/lib/bouquet/presets";
import {
  CATEGORY_LABELS,
  type BouquetCategory,
  type BouquetOverrides,
  type BouquetPreset,
  type Rgb,
} from "@/lib/bouquet/types";
import type { GiftDayDraft } from "@/lib/gifts/types";

const iconProps = { size: 14, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

const shell =
  "rounded-2xl border border-transparent bg-background p-3 shadow-border [-webkit-tap-highlight-color:transparent]";

const labelClass = "mb-1 block font-mono text-[10px] uppercase tracking-wide text-zinc-500";

const fieldClass =
  "w-full rounded-xl border border-transparent bg-white/5 px-2.5 py-2 font-mono text-xs text-zinc-100 outline-none hover:bg-white/10";

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-zinc-100 hover:bg-white/10 aria-pressed:bg-rose-400 aria-pressed:text-zinc-950 [-webkit-tap-highlight-color:transparent]";

const CATEGORIES: Array<BouquetCategory | "all"> = [
  "all",
  "signature",
  "classic",
  "radial",
  "architectural",
  "filler",
  "exotic",
];

function rgbToHex(rgb: Rgb): string {
  return `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function hexToRgb(hex: string): Rgb | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const value = match[1]!;
  return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
}

export function BouquetCustomizer({
  preset,
  overrides,
  speed,
  paused,
  message,
  onPreset,
  onOverrides,
  onSpeed,
  onTogglePause,
  onRestart,
  onMessage,
  onReplayMessage,
  onGiftPreview,
}: {
  preset: BouquetPreset;
  overrides: BouquetOverrides;
  speed: number;
  paused: boolean;
  message: string;
  onPreset: (id: string) => void;
  onOverrides: (patch: BouquetOverrides) => void;
  onSpeed: (speed: number) => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onMessage: (text: string) => void;
  onReplayMessage: () => void;
  onGiftPreview?: (day: GiftDayDraft) => void;
}) {
  const [category, setCategory] = useState<BouquetCategory | "all">("all");
  const dedication = overrides.dedication ?? preset.dedication;
  const dedicationSub = overrides.dedicationSub ?? preset.dedicationSub;
  const ribbon = overrides.ribbonColor ?? rampPreviewColor(preset.ribbon.ramp);
  const wrapper = overrides.wrapperColor ?? rampPreviewColor(preset.wrapper.ramp);

  const filtered = useMemo(() => {
    if (category === "all") return BOUQUET_PRESETS;
    return BOUQUET_PRESETS.filter((item) => item.category === category);
  }, [category]);

  return (
    <aside className="z-10 h-full overflow-y-auto overscroll-contain">
      <div className="space-y-3 p-3 sm:p-4 md:space-y-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wide text-rose-200">Gift Flor</p>
          <h1 className="mt-1 font-mono text-sm text-zinc-100">Buquê ASCII</h1>
          <p className="mt-1 hidden font-mono text-[11px] leading-relaxed text-zinc-400 md:block">
            {BOUQUET_PRESETS.length} arranjos — 8 assinatura + 50 espécies com billboards distintos.
          </p>
        </div>

        <GiftPlanner onPreview={onGiftPreview} />

        <div className={shell}>
          <p className={labelClass}>Categoria</p>
          <div className="mb-2 flex gap-1 overflow-x-auto pb-1 md:mb-3 md:flex-wrap md:overflow-visible md:pb-0">
            {CATEGORIES.map((item) => {
              const active = category === item;
              const label = item === "all" ? "Todas" : CATEGORY_LABELS[item];
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(item)}
                  className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] ${
                    active ? "bg-rose-400 text-zinc-950" : "bg-white/5 text-zinc-300 hover:bg-white/10"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <p className={labelClass}>
            Presets <span className="normal-case tracking-normal text-zinc-600">({filtered.length})</span>
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 md:grid md:max-h-64 md:gap-1.5 md:overflow-y-auto md:pb-0 md:pr-1">
            {filtered.map((item) => {
              const active = item.id === preset.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onPreset(item.id)}
                  className={`min-w-[9.5rem] shrink-0 rounded-xl px-2.5 py-2 text-left font-mono transition md:min-w-0 ${
                    active ? "bg-rose-400 text-zinc-950" : "bg-white/5 text-zinc-200 hover:bg-white/10"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-xs">{item.title}</span>
                    <span className="size-2 rounded-full" style={{ background: item.accent }} aria-hidden="true" />
                  </span>
                  <span className={`mt-1 block truncate text-[10px] ${active ? "text-zinc-800" : "text-zinc-500"}`}>
                    {item.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={shell}>
          <label className={labelClass} htmlFor="side-message">
            Texto ao lado
          </label>
          <textarea
            id="side-message"
            className={`${fieldClass} min-h-28 resize-y`}
            value={message}
            maxLength={420}
            placeholder="Escreva a mensagem que aparece aos poucos…"
            onChange={(event) => onMessage(event.target.value)}
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] text-zinc-500">{message.length}/420</p>
            <button type="button" className={chip} onClick={onReplayMessage}>
              Reescrever
            </button>
          </div>
        </div>

        <MusicPlayer />

        <div className={shell}>
          <label className={labelClass} htmlFor="dedication">
            Dedicatória
          </label>
          <input
            id="dedication"
            className={fieldClass}
            value={dedication}
            maxLength={28}
            onChange={(event) => onOverrides({ dedication: event.target.value })}
          />
          <label className={`${labelClass} mt-3`} htmlFor="dedication-sub">
            Subtítulo
          </label>
          <input
            id="dedication-sub"
            className={fieldClass}
            value={dedicationSub}
            maxLength={36}
            onChange={(event) => onOverrides({ dedicationSub: event.target.value })}
          />

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className={labelClass} htmlFor="ribbon">
                Laço
              </label>
              <input
                id="ribbon"
                type="color"
                value={rgbToHex(ribbon)}
                onChange={(event) => {
                  const next = hexToRgb(event.target.value);
                  if (next) onOverrides({ ribbonColor: next });
                }}
                className="h-9 w-full cursor-pointer rounded-xl border-0 bg-transparent"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="wrapper">
                Embrulho
              </label>
              <input
                id="wrapper"
                type="color"
                value={rgbToHex(wrapper)}
                onChange={(event) => {
                  const next = hexToRgb(event.target.value);
                  if (next) onOverrides({ wrapperColor: next });
                }}
                className="h-9 w-full cursor-pointer rounded-xl border-0 bg-transparent"
              />
            </div>
          </div>

          <label className={`${labelClass} mt-3`} htmlFor="speed">
            Velocidade {speed.toFixed(1)}×
          </label>
          <input
            id="speed"
            type="range"
            min={0.25}
            max={2.5}
            step={0.25}
            value={speed}
            onChange={(event) => onSpeed(Number(event.target.value))}
            className="w-full accent-rose-400"
          />
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-full border border-transparent bg-background p-1 shadow-border">
          <button type="button" className={chip} onClick={onTogglePause} aria-pressed={paused}>
            {paused ? <Play {...iconProps} className="translate-x-0.5" aria-hidden="true" /> : <Pause {...iconProps} aria-hidden="true" />}
            {paused ? "Continuar" : "Pausar"}
          </button>
          <button type="button" className={chip} onClick={onRestart}>
            <RotateCcw {...iconProps} aria-hidden="true" />
            Reiniciar
          </button>
        </div>
      </div>
    </aside>
  );
}
