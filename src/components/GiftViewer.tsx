"use client";

import { useEffect, useMemo, useState } from "react";
import { BouquetCanvas } from "@/components/BouquetCanvas";
import { MusicPlayer } from "@/components/MusicPlayer";
import { TypewriterMessage } from "@/components/TypewriterMessage";
import { getBouquetPreset } from "@/lib/bouquet/presets";
import type { GiftDelivery } from "@/lib/gifts/types";

export function GiftViewer({ delivery }: { delivery: GiftDelivery }) {
  const preset = useMemo(() => getBouquetPreset(delivery.bouquetId), [delivery.bouquetId]);
  const [run, setRun] = useState(0);

  useEffect(() => {
    setRun((value) => value + 1);
  }, [delivery.token]);

  return (
    <main className="flex h-dvh w-full flex-col overflow-hidden bg-[#0b0a10] text-[#f6f1ea]">
      <section className="relative min-h-0 min-w-0 flex-1">
        <BouquetCanvas key={`${preset.id}:${run}`} preset={preset} overrides={{}} speed={1} paused={false} />
        <TypewriterMessage text={delivery.displayText} restartKey={`${delivery.token}:${run}`} />
      </section>
      {delivery.musicUrl ? (
        <div className="shrink-0 border-t border-white/10 bg-black/40 p-3">
          <MusicPlayer initialUrl={delivery.musicUrl} persist={false} />
        </div>
      ) : null}
    </main>
  );
}
