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
    <main className="relative h-dvh w-full overflow-hidden bg-[#0b0a10] text-[#f6f1ea]">
      <BouquetCanvas key={`${preset.id}:${run}`} preset={preset} overrides={{}} speed={1} paused={false} />
      <TypewriterMessage text={delivery.displayText} restartKey={`${delivery.token}:${run}`} />
      {delivery.musicUrl ? (
        <MusicPlayer initialUrl={delivery.musicUrl} persist={false} autoPlay />
      ) : null}
    </main>
  );
}
