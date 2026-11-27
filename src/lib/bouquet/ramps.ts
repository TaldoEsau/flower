import type { ColorRamp, Rgb } from "@/lib/bouquet/types";

export function ramp(...colors: Rgb[]): ColorRamp {
  return colors;
}

export function sampleRamp(colors: ColorRamp, brightness: number): Rgb {
  if (colors.length === 0) return [255, 255, 255];
  const t = Math.max(0, Math.min(0.999, brightness)) * (colors.length - 1);
  const i = Math.floor(t);
  const f = t - i;
  const a = colors[i]!;
  const b = colors[Math.min(colors.length - 1, i + 1)]!;
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

export function solidRamp(color: Rgb, steps = 6): ColorRamp {
  const out: ColorRamp = [];
  for (let i = 0; i < steps; i += 1) {
    const t = 0.35 + (i / Math.max(1, steps - 1)) * 0.65;
    out.push([
      Math.round(color[0] * t),
      Math.round(color[1] * t),
      Math.round(color[2] * t),
    ]);
  }
  return out;
}

export const WHITE = ramp([180, 190, 200], [210, 218, 226], [230, 236, 242], [244, 248, 251], [255, 255, 255]);
export const PINK = ramp([120, 40, 70], [180, 70, 110], [220, 100, 140], [255, 140, 180], [255, 190, 210]);
export const RED = ramp([90, 10, 20], [140, 20, 35], [190, 30, 50], [230, 50, 70], [255, 110, 100]);
export const PURPLE = ramp([60, 30, 100], [100, 50, 160], [140, 90, 200], [180, 130, 230], [220, 180, 255]);
export const YELLOW = ramp([140, 100, 20], [190, 150, 30], [230, 190, 50], [255, 220, 90], [255, 240, 160]);
export const ORANGE = ramp([140, 60, 10], [190, 100, 20], [230, 140, 40], [255, 170, 70], [255, 200, 120]);
export const GOLD = ramp([120, 80, 20], [170, 120, 30], [210, 160, 40], [240, 200, 70], [255, 230, 120]);
export const DARK_CENTER = ramp([40, 20, 10], [70, 35, 15], [100, 55, 20], [130, 75, 30], [160, 100, 40]);
export const GREENS = ramp([10, 40, 18], [20, 70, 30], [30, 110, 45], [50, 150, 65], [90, 190, 90]);
export const OLIVE = ramp([40, 50, 20], [70, 85, 35], [100, 120, 50], [130, 150, 70], [160, 180, 100]);
export const MINT = ramp([10, 80, 70], [20, 130, 110], [40, 180, 150], [80, 220, 190], [140, 255, 230]);
export const CYAN = ramp([10, 60, 90], [20, 120, 160], [40, 190, 220], [80, 230, 255], [180, 250, 255]);
export const MAGENTA = ramp([80, 10, 70], [140, 20, 120], [200, 40, 180], [255, 70, 220], [255, 160, 240]);
export const NAVY = ramp([10, 20, 50], [20, 40, 90], [40, 70, 140], [70, 110, 180], [120, 160, 220]);
export const PAPER = ramp([120, 125, 135], [160, 165, 175], [200, 205, 215], [230, 233, 238], [248, 250, 252]);
export const KRAFT = ramp([90, 55, 25], [130, 85, 40], [170, 120, 60], [200, 155, 90], [230, 190, 130]);
export const BLACK_WRAP = ramp([12, 12, 16], [28, 28, 34], [48, 48, 56], [80, 78, 70], [160, 140, 80]);
export const CREAM = ramp([160, 145, 120], [190, 175, 150], [220, 205, 180], [240, 228, 210], [255, 248, 235]);
export const ROSE_WRAP = ramp([140, 80, 100], [180, 120, 140], [220, 160, 180], [245, 200, 215], [255, 230, 240]);
export const HOLO = ramp([40, 40, 80], [60, 100, 160], [120, 80, 200], [80, 200, 220], [220, 240, 255]);
export const MIDNIGHT = ramp([8, 12, 40], [16, 28, 70], [30, 50, 110], [50, 80, 150], [100, 130, 180]);
export const RIBBON_PINK = ramp([120, 20, 60], [180, 40, 100], [230, 60, 130], [255, 100, 160], [255, 160, 200]);
export const RIBBON_RED = ramp([100, 10, 20], [160, 20, 35], [210, 35, 50], [240, 70, 70], [255, 120, 110]);
export const SILVER = ramp([90, 95, 105], [130, 135, 145], [170, 175, 185], [210, 215, 225], [240, 244, 248]);
