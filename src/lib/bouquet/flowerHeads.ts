import { sampleRamp } from "@/lib/bouquet/ramps";
import type { FlowerHead, Rgb } from "@/lib/bouquet/types";

const PETAL_SHADE = "+*#%";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function shadeIndex(b: number): string {
  return PETAL_SHADE[clamp(Math.floor(b * PETAL_SHADE.length), 0, PETAL_SHADE.length - 1)] ?? "#";
}

export type PaintCell = (
  col: number,
  row: number,
  depth: number,
  glyph: string,
  color: Rgb,
) => void;

function dimFromDepth(zt: number): number {
  return -0.4 * (1 - clamp((zt + 0.6) / 1.2, 0, 1));
}

function forDisc(
  fx: number,
  fy: number,
  rx: number,
  ry: number,
  fn: (dx: number, dy: number, s: number, col: number, row: number) => void,
): void {
  for (let row = Math.floor(fy - ry) - 1; row <= Math.ceil(fy + ry) + 1; row += 1) {
    const dy = (row + 0.5 - fy) / ry;
    for (let col = Math.floor(fx - rx) - 1; col <= Math.ceil(fx + rx) + 1; col += 1) {
      const dx = (col + 0.5 - fx) / rx;
      const s = Math.hypot(dx, dy);
      if (s > 1.05) continue;
      fn(dx, dy, s, col, row);
    }
  }
}

function paintRadial(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  rot: number,
  dim: number,
  paint: PaintCell,
  opts: {
    inner?: number;
    reachPow?: number;
    droop?: number;
    pointed?: boolean;
    soft?: boolean;
    ringLayers?: number;
  } = {},
): void {
  const nPet = Math.max(5, flower.petalCount);
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  const inner = opts.inner ?? 0.3;
  const reachPow = opts.reachPow ?? 0.7;
  const droop = opts.droop ?? 0;

  forDisc(fx, fy, rx, ry, (dx, dy, s, col, row) => {
    const adjY = dy + droop * s * s;
    const s2 = Math.hypot(dx, adjY);
    if (s2 > 1) return;
    if (s2 < inner) {
      if (!center) return;
      const b = clamp(0.55 - 0.35 * dx - 0.35 * adjY + dim, 0, 0.999);
      paint(col, row, zt + 0.06, s2 < 0.17 ? "@" : "o", sampleRamp(center, b));
      return;
    }
    const ph = Math.atan2(adjY, dx);
    let reach = 0.32 + 0.68 * Math.abs(Math.cos((nPet * (ph + rot)) / 2)) ** reachPow;
    if (opts.pointed) {
      const tip = Math.abs(Math.cos(nPet * (ph + rot)));
      reach = 0.25 + 0.75 * tip ** 0.35;
    }
    if (opts.ringLayers && opts.ringLayers > 1) {
      const layer = Math.floor(s2 * opts.ringLayers);
      reach *= 0.92 + (layer % 2) * 0.08;
    }
    if (s2 > reach) return;
    const edge = s2 > reach - 0.14 ? -0.22 : 0;
    const soft = opts.soft ? 0.08 * Math.sin(ph * 3) : 0;
    const b = clamp(0.62 - 0.22 * dx - 0.28 * adjY + 0.12 * s2 + edge + soft + dim, 0, 0.999);
    paint(col, row, zt + 0.04 * (1 - s2), shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintSpiral(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  rot: number,
  dim: number,
  paint: PaintCell,
  tight = false,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  const turns = tight ? 3.4 : 2.4;
  forDisc(fx, fy, rx, ry, (dx, dy, s, col, row) => {
    if (s > 1) return;
    if (s < (tight ? 0.18 : 0.22)) {
      if (!center) return;
      const b = clamp(0.5 - 0.2 * dx - 0.25 * dy + dim, 0, 0.999);
      paint(col, row, zt + 0.07, s < 0.1 ? "@" : "#", sampleRamp(center, b));
      return;
    }
    const ph = Math.atan2(dy, dx) + rot;
    const spiral = (ph / (Math.PI * 2) + s * turns) % 1;
    const ridge = Math.abs(spiral - 0.5);
    if (ridge > (tight ? 0.22 : 0.28) && s > 0.4) return;
    const layers = Math.floor(s * (tight ? 5 : 4));
    const edge = s > 0.88 ? -0.2 : layers % 2 === 0 ? 0.05 : -0.05;
    const b = clamp(0.58 - 0.2 * dx - 0.25 * dy + 0.1 * s + edge + dim, 0, 0.999);
    paint(col, row, zt + 0.03 * (1 - s), shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintCup(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  dim: number,
  paint: PaintCell,
  open = false,
): void {
  const petal = flower.petalRamp;
  const tall = open ? 1.05 : 1.15;
  for (let row = Math.floor(fy - ry * tall) - 1; row <= Math.ceil(fy + ry) + 1; row += 1) {
    const dy = (row + 0.5 - fy) / (ry * tall);
    const v = (1 - dy) / 2;
    if (v < 0 || v > 1) continue;
    for (let col = Math.floor(fx - rx) - 1; col <= Math.ceil(fx + rx) + 1; col += 1) {
      const dx = (col + 0.5 - fx) / rx;
      const hw = (open ? 0.78 : 0.62) * Math.sin(Math.PI * 0.5 * Math.min(1, v * 1.5 + 0.05));
      if (hw <= 0 || Math.abs(dx) > hw) continue;
      const xn = dx / hw;
      if (!open && v > 0.72 + 0.28 * Math.cos(1.5 * Math.PI * xn) ** 2) continue;
      const seam = Math.abs(Math.abs(xn) - 0.33) < 0.12 && v > 0.3 ? -0.25 : 0;
      const b = clamp(0.55 - 0.3 * xn + 0.1 * v + seam + dim, 0, 0.999);
      paint(col, row, zt + 0.03, shadeIndex(b), sampleRamp(petal, b));
    }
  }
}

function paintSpike(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  dim: number,
  paint: PaintCell,
  fluffy = false,
): void {
  const petal = flower.petalRamp;
  const tallRy = ry * (fluffy ? 2.2 : 1.85);
  for (let row = Math.floor(fy - tallRy) - 1; row <= Math.ceil(fy + ry * 0.35) + 1; row += 1) {
    const dy = (fy - (row + 0.5)) / tallRy;
    if (dy < 0 || dy > 1) continue;
    const hw = fluffy
      ? 0.55 * Math.sin(dy * Math.PI) * (0.7 + 0.3 * Math.sin(dy * 18))
      : 0.35 + 0.25 * Math.sin(dy * Math.PI);
    for (let col = Math.floor(fx - rx * 1.2) - 1; col <= Math.ceil(fx + rx * 1.2) + 1; col += 1) {
      const dx = (col + 0.5 - fx) / rx;
      if (Math.abs(dx) > hw) continue;
      const bump = Math.sin(dy * (fluffy ? 20 : 14)) * 0.08;
      if (Math.abs(dx) > hw * 0.85 + bump) continue;
      const b = clamp(0.45 + 0.35 * dy - 0.2 * Math.abs(dx) + dim, 0, 0.999);
      paint(col, row, zt + dy * 0.02, shadeIndex(b), sampleRamp(petal, b));
    }
  }
}

function paintStar(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  rot: number,
  dim: number,
  paint: PaintCell,
  stamens = false,
): void {
  const nPet = Math.max(5, flower.petalCount);
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  forDisc(fx, fy, rx, ry, (dx, dy, s, col, row) => {
    if (s > 1) return;
    const ph = Math.atan2(dy, dx) + rot;
    const tip = Math.abs(Math.cos((nPet * ph) / 2));
    const reach = 0.2 + 0.8 * tip ** 0.45;
    if (s > reach) return;
    if (s < 0.22) {
      if (stamens && center) {
        const ray = Math.abs(Math.cos(ph * 3 + rot));
        const b = clamp(0.55 + 0.3 * ray + dim, 0, 0.999);
        paint(col, row, zt + 0.08, s < 0.08 ? "@" : "|", sampleRamp(center, b));
        return;
      }
      if (center) {
        const b = clamp(0.55 - 0.2 * s + dim, 0, 0.999);
        paint(col, row, zt + 0.07, "@", sampleRamp(center, b));
        return;
      }
    }
    const b = clamp(0.55 - 0.2 * dx - 0.15 * dy + 0.15 * tip + dim, 0, 0.999);
    paint(col, row, zt + 0.03 * (1 - s), shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintCluster(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  seed: number,
  dim: number,
  paint: PaintCell,
  count = 12,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  for (let i = 0; i < count; i += 1) {
    const a = seed + i * 2.399;
    const rad = (0.15 + (i % 5) * 0.12) * Math.min(rx, ry);
    const cx = fx + Math.cos(a) * rad * 1.1;
    const cy = fy + Math.sin(a) * rad * 0.85;
    const r = Math.max(1.2, Math.min(rx, ry) * 0.22);
    forDisc(cx, cy, r, r * 0.9, (dx, dy, s, col, row) => {
      if (s > 1) return;
      if (s < 0.35 && center) {
        paint(col, row, zt + 0.05, "o", sampleRamp(center, 0.6 + dim));
        return;
      }
      const b = clamp(0.55 - 0.2 * s + dim, 0, 0.999);
      paint(col, row, zt + 0.02, shadeIndex(b), sampleRamp(petal, b));
    });
  }
}

function paintCloud(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  seed: number,
  dim: number,
  paint: PaintCell,
): void {
  const petal = flower.petalRamp;
  for (let i = 0; i < 28; i += 1) {
    const a = seed + i * 1.7;
    const rr = (0.2 + (i % 7) * 0.1) * Math.min(rx, ry);
    const cx = fx + Math.cos(a) * rr;
    const cy = fy + Math.sin(a * 1.3) * rr * 0.75;
    const col = Math.round(cx);
    const row = Math.round(cy);
    const tw = ((i * 13 + Math.floor(seed * 10)) % 3) === 0;
    const b = clamp(0.55 + (tw ? 0.3 : 0) + dim, 0, 0.999);
    paint(col, row, zt + 0.01, tw ? "*" : "·", sampleRamp(petal, b));
  }
}

function paintCalla(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  dim: number,
  paint: PaintCell,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  for (let row = Math.floor(fy - ry * 1.3) - 1; row <= Math.ceil(fy + ry * 0.6) + 1; row += 1) {
    const dy = (row + 0.5 - fy) / (ry * 1.3);
    const v = (1 - dy) / 2;
    if (v < 0 || v > 1.05) continue;
    for (let col = Math.floor(fx - rx) - 1; col <= Math.ceil(fx + rx) + 1; col += 1) {
      const dx = (col + 0.5 - fx) / rx;
      const funnel = 0.25 + 0.7 * Math.sin(Math.PI * Math.min(1, v * 1.1));
      const curl = 0.18 * Math.sin(v * Math.PI);
      if (dx < -funnel || dx > funnel * 0.55 + curl) continue;
      if (Math.abs(dx) < 0.12 && v > 0.2 && v < 0.85 && center) {
        const b = clamp(0.5 + 0.2 * v + dim, 0, 0.999);
        paint(col, row, zt + 0.05, "|", sampleRamp(center, b));
        continue;
      }
      const b = clamp(0.5 - 0.25 * dx + 0.15 * v + dim, 0, 0.999);
      paint(col, row, zt + 0.03, shadeIndex(b), sampleRamp(petal, b));
    }
  }
}

function paintOrchid(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  rot: number,
  dim: number,
  paint: PaintCell,
  robust = false,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  forDisc(fx, fy, rx * (robust ? 1.1 : 1), ry * (robust ? 1.05 : 0.95), (dx, dy, s, col, row) => {
    if (s > 1) return;
    const ph = Math.atan2(dy, dx) + rot;
    // butterfly: wide wings + lower lip
    const wing = Math.abs(Math.cos(ph)) ** 0.4;
    const lip = dy > 0.15 ? 0.35 * Math.cos((ph - Math.PI / 2) * 2) : 0;
    const reach = 0.35 + 0.55 * wing + lip;
    if (s > reach) return;
    if (s < 0.22 && center) {
      const b = clamp(0.6 + dim, 0, 0.999);
      paint(col, row, zt + 0.07, "@", sampleRamp(center, b));
      return;
    }
    const b = clamp(0.55 - 0.15 * dx - 0.1 * dy + 0.2 * wing + dim, 0, 0.999);
    paint(col, row, zt + 0.03 * (1 - s), shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintIris(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  dim: number,
  paint: PaintCell,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  forDisc(fx, fy, rx, ry * 1.15, (dx, dy, s, col, row) => {
    if (s > 1.05) return;
    // standards up, falls down
    const up = dy < -0.05 ? Math.abs(dx) < 0.55 - (-dy) * 0.2 : false;
    const fall = dy > 0 ? Math.abs(dx) < 0.75 * (1 - dy * 0.35) : false;
    if (!up && !fall && s > 0.25) return;
    if (s < 0.2 && center) {
      paint(col, row, zt + 0.06, "o", sampleRamp(center, 0.55 + dim));
      return;
    }
    const b = clamp(0.5 - 0.2 * dx + (up ? 0.15 : -0.05) + dim, 0, 0.999);
    paint(col, row, zt + 0.03, shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintAnthurium(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  dim: number,
  paint: PaintCell,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  forDisc(fx, fy, rx, ry * 1.1, (dx, dy, s, col, row) => {
    // heart shape
    const x = dx;
    const y = -dy;
    const heart =
      (x * x + y * y - 0.35) ** 3 - x * x * y * y * y < 0 ||
      (Math.hypot(x, y - 0.15) < 0.55 && y > -0.35);
    if (!heart) return;
    if (Math.abs(x) < 0.08 && y > -0.35 && y < 0.55 && center) {
      paint(col, row, zt + 0.07, "|", sampleRamp(center, 0.65 + dim));
      return;
    }
    const b = clamp(0.55 - 0.15 * Math.abs(x) + 0.1 * y + dim, 0, 0.999);
    paint(col, row, zt + 0.03, shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintStrelitzia(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  dim: number,
  paint: PaintCell,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  for (let row = Math.floor(fy - ry) - 1; row <= Math.ceil(fy + ry) + 1; row += 1) {
    const dy = (row + 0.5 - fy) / ry;
    for (let col = Math.floor(fx - rx * 1.3) - 1; col <= Math.ceil(fx + rx * 1.3) + 1; col += 1) {
      const dx = (col + 0.5 - fx) / rx;
      // angular bird: beak left, crest up-right
      const beak = dx < 0 && Math.abs(dy) < 0.25 - dx * 0.15 && dx > -1;
      const crest = dx > -0.1 && dy < -0.05 && dy > -0.95 && Math.abs(dx - (-dy) * 0.4) < 0.35;
      const boat = Math.abs(dy) < 0.18 && Math.abs(dx) < 0.7;
      if (!beak && !crest && !boat) continue;
      const ramp = crest && center ? center : petal;
      const b = clamp(0.5 + (crest ? 0.2 : 0) - 0.1 * Math.abs(dx) + dim, 0, 0.999);
      paint(col, row, zt + 0.04, shadeIndex(b), sampleRamp(ramp, b));
    }
  }
}

function paintProtea(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  rot: number,
  dim: number,
  paint: PaintCell,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  const n = Math.max(16, flower.petalCount);
  forDisc(fx, fy, rx, ry, (dx, dy, s, col, row) => {
    if (s > 1) return;
    const ph = Math.atan2(dy, dx) + rot;
    const bract = Math.abs(Math.cos((n * ph) / 2)) ** 0.25;
    const reach = 0.35 + 0.65 * bract;
    if (s > reach) return;
    if (s < 0.4) {
      if (!center) return;
      const b = clamp(0.45 + 0.2 * s + dim, 0, 0.999);
      paint(col, row, zt + 0.05, s < 0.2 ? "@" : "*", sampleRamp(center, b));
      return;
    }
    const b = clamp(0.5 + 0.25 * bract - 0.15 * s + dim, 0, 0.999);
    paint(col, row, zt + 0.03 * (1 - s), shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintFrilly(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  rot: number,
  dim: number,
  paint: PaintCell,
): void {
  const petal = flower.petalRamp;
  const center = flower.centerRamp;
  const n = Math.max(8, flower.petalCount);
  forDisc(fx, fy, rx, ry, (dx, dy, s, col, row) => {
    if (s > 1) return;
    if (s < 0.28) {
      if (!center) return;
      paint(col, row, zt + 0.06, "o", sampleRamp(center, 0.55 + dim));
      return;
    }
    const ph = Math.atan2(dy, dx) + rot;
    const frill = 0.12 * Math.sin(n * 2 * ph) * Math.sin(s * Math.PI);
    const reach = 0.85 + frill;
    if (s > reach) return;
    const b = clamp(0.55 - 0.2 * dx + frill + dim, 0, 0.999);
    paint(col, row, zt + 0.03, shadeIndex(b), sampleRamp(petal, b));
  });
}

function paintTrumpet(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  rot: number,
  dim: number,
  paint: PaintCell,
): void {
  // narcissus: 6 petals + central crown
  paintStar(flower, fx, fy, zt, rx, ry, rot, dim, paint, false);
  const petal = flower.centerRamp ?? flower.petalRamp;
  forDisc(fx, fy, rx * 0.35, ry * 0.35, (dx, dy, s, col, row) => {
    if (s > 1) return;
    const b = clamp(0.6 - 0.2 * s + dim, 0, 0.999);
    paint(col, row, zt + 0.09, s > 0.7 ? "#" : "@", sampleRamp(petal, b));
  });
}

export function paintFlowerHead(
  flower: FlowerHead,
  fx: number,
  fy: number,
  zt: number,
  rx: number,
  ry: number,
  ang: number,
  paint: PaintCell,
): void {
  const dim = dimFromDepth(zt);
  const rot = flower.seed + ang * 0.7;

  switch (flower.kind) {
    case "rose":
    case "camellia":
    case "gardenia":
    case "spray_rose":
      paintSpiral(flower, fx, fy, zt, rx, ry, rot, dim, paint, false);
      break;
    case "ranunculus":
    case "lisianthus":
      paintSpiral(flower, fx, fy, zt, rx, ry, rot, dim, paint, true);
      break;
    case "peony":
    case "hydrangea":
      paintRadial(flower, fx, fy, zt, rx * 1.08, ry * 1.08, rot, dim, paint, {
        soft: true,
        ringLayers: 4,
        reachPow: 0.55,
        inner: 0.22,
      });
      break;
    case "dahlia":
    case "zinnia":
    case "chrysanthemum":
      paintRadial(flower, fx, fy, zt, rx, ry, rot, dim, paint, {
        pointed: flower.kind === "dahlia",
        ringLayers: flower.kind === "chrysanthemum" ? 5 : 3,
        reachPow: 0.5,
        inner: 0.25,
      });
      break;
    case "carnation":
      paintFrilly(flower, fx, fy, zt, rx, ry, rot, dim, paint);
      break;
    case "sunflower":
      paintRadial(flower, fx, fy, zt, rx, ry, rot, dim, paint, { inner: 0.42, reachPow: 0.6 });
      break;
    case "daisy":
    case "chamomile":
    case "cosmos":
      paintRadial(flower, fx, fy, zt, rx * (flower.kind === "chamomile" ? 0.75 : 1), ry * (flower.kind === "chamomile" ? 0.75 : 1), rot, dim, paint, {
        inner: 0.28,
        soft: flower.kind === "cosmos",
      });
      break;
    case "gerbera":
    case "aster":
    case "calendula":
      paintRadial(flower, fx, fy, zt, rx, ry, rot, dim, paint, {
        pointed: flower.kind === "aster",
        ringLayers: 2,
        inner: 0.3,
      });
      break;
    case "echinacea":
      paintRadial(flower, fx, fy, zt, rx, ry, rot, dim, paint, { droop: 0.35, inner: 0.38 });
      break;
    case "anemone":
      paintRadial(flower, fx, fy, zt, rx, ry, rot, dim, paint, { inner: 0.32, soft: true });
      break;
    case "tulip":
      paintCup(flower, fx, fy, zt, rx, ry, dim, paint, false);
      break;
    case "amaryllis":
      paintCup(flower, fx, fy, zt, rx * 1.15, ry * 1.1, dim, paint, true);
      break;
    case "calla":
      paintCalla(flower, fx, fy, zt, rx, ry, dim, paint);
      break;
    case "lily":
    case "hibiscus":
    case "jasmine":
    case "sakura":
    case "everlasting":
      paintStar(flower, fx, fy, zt, rx * (flower.kind === "jasmine" || flower.kind === "everlasting" ? 0.7 : 1), ry * (flower.kind === "jasmine" || flower.kind === "everlasting" ? 0.7 : 1), rot, dim, paint, flower.kind === "lily" || flower.kind === "hibiscus");
      break;
    case "phalaenopsis":
      paintOrchid(flower, fx, fy, zt, rx, ry, rot, dim, paint, false);
      break;
    case "cymbidium":
      paintOrchid(flower, fx, fy, zt, rx, ry, rot, dim, paint, true);
      break;
    case "iris":
      paintIris(flower, fx, fy, zt, rx, ry, dim, paint);
      break;
    case "gladiolus":
    case "snapdragon":
    case "delphinium":
    case "lavender":
    case "veronica":
    case "hyacinth":
    case "astilbe":
      paintSpike(flower, fx, fy, zt, rx * (flower.kind === "lavender" || flower.kind === "veronica" ? 0.65 : 0.85), ry, dim, paint, flower.kind === "astilbe" || flower.kind === "hyacinth");
      break;
    case "gypsophila":
    case "waxflower":
    case "statice":
      paintCloud(flower, fx, fy, zt, rx, ry, flower.seed, dim, paint);
      break;
    case "freesia":
    case "alstroemeria":
      paintCluster(flower, fx, fy, zt, rx, ry, flower.seed, dim, paint, flower.kind === "freesia" ? 8 : 10);
      break;
    case "protea":
      paintProtea(flower, fx, fy, zt, rx * 1.15, ry * 1.15, rot, dim, paint);
      break;
    case "strelitzia":
      paintStrelitzia(flower, fx, fy, zt, rx, ry, dim, paint);
      break;
    case "anthurium":
      paintAnthurium(flower, fx, fy, zt, rx, ry, dim, paint);
      break;
    case "poppy":
    case "magnolia":
      paintRadial(flower, fx, fy, zt, rx * (flower.kind === "magnolia" ? 1.2 : 1), ry * (flower.kind === "magnolia" ? 1.15 : 1), rot, dim, paint, {
        soft: true,
        inner: flower.kind === "poppy" ? 0.35 : 0.25,
        reachPow: 0.85,
      });
      break;
    case "narcissus":
      paintTrumpet(flower, fx, fy, zt, rx, ry, rot, dim, paint);
      break;
    case "crystal":
      paintStar(flower, fx, fy, zt, rx, ry, rot, dim, paint, false);
      break;
    default:
      paintRadial(flower, fx, fy, zt, rx, ry, rot, dim, paint);
  }
}

export function flowerRadiusFor(kind: FlowerHead["kind"], scale: number, rnd: () => number): number {
  const jitter = rnd() * 0.02;
  switch (kind) {
    case "sunflower":
    case "protea":
    case "hydrangea":
    case "peony":
    case "magnolia":
      return (0.16 + jitter) * scale;
    case "amaryllis":
    case "hibiscus":
    case "lily":
      return (0.15 + jitter) * scale;
    case "rose":
    case "camellia":
    case "gardenia":
    case "dahlia":
    case "gerbera":
      return (0.13 + jitter) * scale;
    case "chamomile":
    case "jasmine":
    case "everlasting":
    case "waxflower":
    case "spray_rose":
      return (0.08 + jitter) * scale;
    case "lavender":
    case "veronica":
    case "gypsophila":
      return (0.07 + jitter) * scale;
    case "tulip":
    case "calla":
      return (0.11 + jitter) * scale;
    case "strelitzia":
    case "anthurium":
      return (0.14 + jitter) * scale;
    default:
      return (0.12 + jitter) * scale;
  }
}
