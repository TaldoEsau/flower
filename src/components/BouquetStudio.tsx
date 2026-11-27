"use client";

import { useEffect, useMemo, useState } from "react";
import { BouquetCanvas } from "@/components/BouquetCanvas";
import { BouquetCustomizer } from "@/components/BouquetCustomizer";
import { TypewriterMessage } from "@/components/TypewriterMessage";
import { getBouquetPreset } from "@/lib/bouquet/presets";
import type { BouquetOverrides } from "@/lib/bouquet/types";
import { buildDisplayText } from "@/lib/gifts/resolve";
import type { GiftDayDraft } from "@/lib/gifts/types";
import { getPoem } from "@/lib/poems/catalog";

const MESSAGE_KEY = "gift-flor-side-message";
const DEFAULT_MESSAGE =
  "Para você,\ncom carinho.\n\nQue este buquê\nguarde um pedaço\ndo meu coração.";

export function BouquetStudio({ initialId }: { initialId?: string }) {
  const [presetId, setPresetId] = useState(initialId ?? "classic-rose-mix");
  const [overrides, setOverrides] = useState<BouquetOverrides>({});
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [messageTick, setMessageTick] = useState(0);

  const preset = useMemo(() => getBouquetPreset(presetId), [presetId]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MESSAGE_KEY);
      if (saved != null) setMessage(saved);
    } catch {
      // ignore
    }
  }, []);

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden bg-[#0b0a10] text-[#f6f1ea] md:flex-row">
      <section className="relative order-1 min-h-0 min-w-0 flex-1 md:order-2">
        <BouquetCanvas
          key={`${preset.id}:${run}`}
          preset={preset}
          overrides={overrides}
          speed={speed}
          paused={paused}
        />
        <TypewriterMessage text={message} restartKey={`${messageTick}:${run}`} />
      </section>
      <div className="order-2 h-[48vh] shrink-0 overflow-hidden border-t border-white/10 md:order-1 md:h-dvh md:w-[24rem] md:border-t-0 md:border-r md:border-white/10">
        <BouquetCustomizer
          preset={preset}
          overrides={overrides}
          speed={speed}
          paused={paused}
          message={message}
          onPreset={(id) => {
            setPresetId(id);
            setOverrides({});
            setRun((value) => value + 1);
            setMessageTick((value) => value + 1);
          }}
          onOverrides={(patch) => setOverrides((current) => ({ ...current, ...patch }))}
          onSpeed={setSpeed}
          onTogglePause={() => setPaused((value) => !value)}
          onRestart={() => {
            setPaused(false);
            setRun((value) => value + 1);
            setMessageTick((value) => value + 1);
          }}
          onMessage={(next) => {
            setMessage(next);
            try {
              localStorage.setItem(MESSAGE_KEY, next);
            } catch {
              // ignore
            }
          }}
          onReplayMessage={() => setMessageTick((value) => value + 1)}
          onGiftPreview={(day: GiftDayDraft) => {
            if (day.bouquetMode === "fixed" && day.bouquetId) {
              setPresetId(day.bouquetId);
              setOverrides({});
            }
            const poemBody =
              day.poemMode === "fixed" && day.poemId ? (getPoem(day.poemId)?.body ?? "") : "";
            const text = buildDisplayText(poemBody, day.message);
            if (text) setMessage(text);
            setRun((value) => value + 1);
            setMessageTick((value) => value + 1);
          }}
        />
      </div>
    </main>
  );
}
