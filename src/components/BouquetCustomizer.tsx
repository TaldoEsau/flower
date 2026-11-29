"use client";

import { useMemo, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { GiftPlanner } from "@/components/GiftPlanner";
import { MusicPlayer } from "@/components/MusicPlayer";
import { BOUQUET_PRESETS } from "@/lib/bouquet/presets";
import {
  CATEGORY_LABELS,
  type BouquetCategory,
  type BouquetPreset,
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

export function BouquetCustomizer({
  preset,
  paused,
  message,
  onPreset,
  onTogglePause,
  onRestart,
  onMessage,
  onReplayMessage,
  onGiftPreview,
}: {
  preset: BouquetPreset;
  paused: boolean;
  message: string;
  onPreset: (id: string) => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onMessage: (text: string) => void;
  onReplayMessage: () => void;
  onGiftPreview?: (day: GiftDayDraft) => void;
}) {
  const [category, setCategory] = useState<BouquetCategory | "all">("all");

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
