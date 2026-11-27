"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { buildBouquetScene } from "@/lib/bouquet/geometry";
import { renderBouquetAscii } from "@/lib/bouquet/asciiRenderer";
import type { BouquetOverrides, BouquetPreset } from "@/lib/bouquet/types";

const COLS = 72;
const ROWS = 44;
const COMPOSITE_REV = 73;
/** holder invertido: 1024×959 */
const HOLDER_ASPECT = 959 / 1024;

export function BouquetCanvas({
  preset,
  overrides,
  speed,
  paused,
}: {
  preset: BouquetPreset;
  overrides: BouquetOverrides;
  speed: number;
  paused: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holderRef = useRef<HTMLImageElement | null>(null);
  const bouquetRef = useRef<HTMLCanvasElement | null>(null);
  const softRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const speedRef = useRef(speed);
  const timeRef = useRef(0);
  const sceneRef = useRef(buildBouquetScene(preset, overrides));

  const scene = useMemo(() => buildBouquetScene(preset, overrides), [preset, overrides]);

  useLayoutEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const holder = new Image();
    holder.decoding = "async";
    // cache-bust após trocar o asset invertido
    holder.src = `/figures/holder.png?v=${COMPOSITE_REV}`;
    holderRef.current = holder;

    const bouquet = document.createElement("canvas");
    const soft = document.createElement("canvas");
    bouquetRef.current = bouquet;
    softRef.current = soft;
    const bctx = bouquet.getContext("2d", { alpha: true });
    const sctx = soft.getContext("2d", { alpha: true });
    if (!bctx || !sctx) return;

    let cellW = 9;
    let cellH = 16;
    let font = "bold 16px ui-monospace, monospace";
    let frame = 0;
    let last = performance.now();
    let alive = true;
    let cssW = 400;
    let cssH = 400;

    const measure = (): void => {
      const family =
        getComputedStyle(document.documentElement).getPropertyValue("--font-terminal").trim() ||
        "ui-monospace, monospace";
      font = `bold 16px ${family}`;
      const probe = document.createElement("canvas").getContext("2d");
      if (probe) {
        probe.font = font;
        cellW = Math.max(8, Math.ceil(probe.measureText("M").width));
        cellH = 17;
      }

      // canvas quadrado centralizado — cabe no stage (mobile incluso)
      const max = Math.min(stage.clientWidth, stage.clientHeight) * 0.96;
      cssW = Math.max(160, Math.floor(max));
      cssH = cssW;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bouquet.width = COLS * cellW;
      bouquet.height = ROWS * cellH;
    };

    measure();

    const paint = (now: number): void => {
      if (!alive) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) timeRef.current += dt * speedRef.current;

      // fundo preto + holder à direita → sobra margem esquerda pro buquê
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, cssW, cssH);

      // composição centralizada no quadro (personagem à direita, buquê à esquerda)
      const holderW = cssW * 0.52;
      const holderH = holderW * HOLDER_ASPECT;
      const holderDx = cssW - holderW - cssW * 0.04;
      const holderDy = (cssH - holderH) / 2;

      const img = holderRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, holderDx, holderDy, holderW, holderH);
      }

      // ASCII transparente + halo forte + cores mais vivas
      const sc = sceneRef.current;
      renderBouquetAscii(
        bctx,
        { ...sc, background: "transparent" },
        COLS,
        ROWS,
        cellW,
        cellH,
        font,
        timeRef.current,
        { hideDedication: true, halo: "strong", boost: true },
      );

      // buffer ASCII quase completo (mantém pétalas/partículas da borda)
      const srcW = bouquet.width;
      const srcH = Math.floor(bouquet.height * 0.92);
      if (soft.width !== srcW || soft.height !== srcH) {
        soft.width = srcW;
        soft.height = srcH;
      }
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.globalCompositeOperation = "source-over";
      sctx.clearRect(0, 0, srcW, srcH);
      sctx.drawImage(bouquet, 0, 0, srcW, srcH, 0, 0, srcW, srcH);

      // bbox do conteúdo colorido + padding generoso (evita corte reto nas flores)
      const pixels = sctx.getImageData(0, 0, srcW, srcH).data;
      let minX = srcW;
      let minY = srcH;
      let maxX = 0;
      let maxY = 0;
      for (let y = 1; y < srcH - 1; y += 2) {
        for (let x = 1; x < srcW - 1; x += 2) {
          const i = (y * srcW + x) * 4;
          const a = pixels[i + 3]!;
          if (a < 50) continue;
          const r = pixels[i]!;
          const g = pixels[i + 1]!;
          const b = pixels[i + 2]!;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          // ignora só o halo quase preto; mantém pétalas e partículas
          if (maxC < 35) continue;
          if (maxC - minC < 12 && maxC < 90) continue;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
      const hasContent = maxX > minX && maxY > minY;
      const padX = hasContent ? Math.max(18, Math.floor((maxX - minX) * 0.08)) : 0;
      const padY = hasContent ? Math.max(14, Math.floor((maxY - minY) * 0.08)) : 0;
      const contentX = hasContent ? Math.max(0, minX - padX) : 0;
      const contentY = hasContent ? Math.max(0, minY - padY) : 0;
      const contentW = hasContent ? Math.min(srcW - contentX, maxX - minX + 1 + padX * 2) : srcW;
      const contentH = hasContent ? Math.min(srcH - contentY, maxY - minY + 1 + padY * 2) : srcH;

      // fade bem suave só na borda externa — não corta pétalas
      sctx.globalCompositeOperation = "destination-in";
      {
        const gx = contentX + contentW / 2;
        const gy = contentY + contentH / 2;
        const r = Math.hypot(contentW, contentH) * 0.78;
        const g = sctx.createRadialGradient(gx, gy, r * 0.9, gx, gy, r);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(0.94, "rgba(0,0,0,1)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, srcW, srcH);
      }
      sctx.globalCompositeOperation = "source-over";

      // ~2× o tamanho anterior — ocupa quase o quadro, sem sair da tela
      const aspect = contentW / Math.max(contentH, 1);
      const handX = holderDx + holderW * 0.2;
      const handY = holderDy + holderH * 0.66;
      const angle = (-36 * Math.PI) / 180;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const inset = 4;
      const bottomLimit = cssH - 22;
      const leftPivot = 0.52;

      let bouquetH = cssH * 0.96;
      const maxWByLeft = Math.max(40, (handX - inset) / leftPivot);
      let bouquetW = Math.min(cssW * 0.94, bouquetH * aspect, maxWByLeft);
      bouquetH = Math.min(bouquetH, bouquetW / Math.max(aspect, 0.01));
      let ox = -bouquetW * leftPivot;
      let oy = -bouquetH * 0.7;

      const project = (lx: number, ly: number): [number, number] => [
        handX + lx * cos - ly * sin,
        handY + lx * sin + ly * cos,
      ];

      const cornerSamples = (bw: number, bh: number, dx: number, dy: number) =>
        [
          [dx, dy],
          [dx + bw * 0.5, dy],
          [dx + bw, dy],
          [dx, dy + bh * 0.5],
          [dx + bw, dy + bh * 0.5],
          [dx, dy + bh],
          [dx + bw * 0.5, dy + bh],
          [dx + bw, dy + bh],
        ] as const;

      const fits = (bw: number, bh: number, dx: number, dy: number): boolean => {
        for (const [lx, ly] of cornerSamples(bw, bh, dx, dy)) {
          const [ax, ay] = project(lx, ly);
          if (ax < inset || ay < inset || ax > cssW - inset || ay > bottomLimit) return false;
        }
        return true;
      };

      for (let i = 0; i < 16; i += 1) {
        if (fits(bouquetW, bouquetH, ox, oy)) break;
        let minAx = Infinity;
        let minAy = Infinity;
        let maxAx = -Infinity;
        let maxAy = -Infinity;
        for (const [lx, ly] of cornerSamples(bouquetW, bouquetH, ox, oy)) {
          const [ax, ay] = project(lx, ly);
          minAx = Math.min(minAx, ax);
          minAy = Math.min(minAy, ay);
          maxAx = Math.max(maxAx, ax);
          maxAy = Math.max(maxAy, ay);
        }
        if (minAx < inset) ox += inset - minAx;
        if (minAy < inset) oy += inset - minAy;
        if (maxAx > cssW - inset) ox -= maxAx - (cssW - inset);
        if (maxAy > bottomLimit) oy -= maxAy - bottomLimit;
        if (i >= 6 && !fits(bouquetW, bouquetH, ox, oy)) {
          bouquetW *= 0.96;
          bouquetH *= 0.96;
          ox = -bouquetW * leftPivot;
          oy = -bouquetH * 0.7;
        }
      }

      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(angle);
      ctx.drawImage(
        soft,
        contentX,
        contentY,
        contentW,
        contentH,
        ox,
        oy,
        bouquetW,
        bouquetH,
      );
      ctx.restore();

      // ponta dos dedos por cima do caule
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(
          holderDx + holderW * 0.28,
          holderDy + holderH * 0.72,
          holderW * 0.055,
          holderH * 0.048,
          -0.1,
          0,
          Math.PI * 2,
        );
        ctx.clip();
        ctx.drawImage(img, holderDx, holderDy, holderW, holderH);
        ctx.restore();
      }

      const family = font.replace(/^bold\s+\d+px\s/, "").replace(/^\d+px\s/, "");
      ctx.textBaseline = "top";
      ctx.font = `12px ${family}`;
      const dedicW = ctx.measureText(sc.dedication).width;
      const gapW = ctx.measureText("  ·  ").width;
      const subW = ctx.measureText(sc.dedicationSub).width;
      const startX = cssW / 2 - (dedicW + gapW + subW) / 2;
      const ty = cssH - 18;
      ctx.textAlign = "left";
      ctx.fillStyle = "#fb7185";
      ctx.fillText(sc.dedication, startX, ty);
      ctx.fillStyle = "#a1a1aa";
      ctx.fillText(`  ·  ${sc.dedicationSub}`, startX + dedicW, ty);

      frame = requestAnimationFrame(paint);
    };

    const start = (): void => {
      frame = requestAnimationFrame(paint);
    };

    if (holder.complete) start();
    else holder.onload = start;

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    document.fonts.ready.then(measure).catch(() => undefined);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [COMPOSITE_REV]);

  return (
    <div ref={stageRef} className="absolute inset-0 flex items-center justify-center overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${preset.title}. ${scene.dedication}`}
        className="block touch-none"
      />
    </div>
  );
}
