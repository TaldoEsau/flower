import { flowerRadiusFor } from "@/lib/bouquet/flowerHeads";
import { solidRamp } from "@/lib/bouquet/ramps";
import type {
  AmbientParticle,
  BouquetOverrides,
  BouquetPreset,
  BouquetScene,
  ColorRamp,
  FlowerHead,
  FlowerSpec,
  PointSample,
  Rgb,
} from "@/lib/bouquet/types";

const NECK: [number, number, number] = [0, -0.12, 0];

function v(x: number, y: number, z: number): [number, number, number] {
  return [x, y, z];
}

function norm(x: number, y: number, z: number): [number, number, number] {
  const m = Math.hypot(x, y, z) || 1;
  return [x / m, y / m, z / m];
}

function cross(a: [number, number, number], b: [number, number, number]): [number, number, number] {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function add(
  p: [number, number, number],
  d: [number, number, number],
  k: number,
): [number, number, number] {
  return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
}

function pushPoint(
  pts: PointSample[],
  x: number,
  y: number,
  z: number,
  nx: number,
  ny: number,
  nz: number,
  ramp: ColorRamp,
  tone: number,
  twoSided: boolean,
  glyph: string | null = null,
): void {
  pts.push({ x, y, z, nx, ny, nz, ramp, tone, twoSided, glyph });
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function addStem(
  pts: PointSample[],
  head: [number, number, number],
  axis: [number, number, number],
  ramp: ColorRamp,
  steps = 70,
): void {
  const base = add(head, axis, -0.03);
  for (let j = 0; j < steps; j += 1) {
    const t = j / Math.max(1, steps - 1);
    const p = v(
      base[0] + (NECK[0] - base[0]) * t,
      base[1] + (NECK[1] - base[1]) * t,
      base[2] + (NECK[2] - base[2]) * t,
    );
    pushPoint(pts, p[0], p[1], p[2], axis[0], 0, axis[2], ramp, -0.15, true);
  }
}

function addLeaves(pts: PointSample[], ramp: ColorRamp, count: number): void {
  for (let i = 0; i < count; i += 1) {
    const a = ((i + 0.4) / count) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const base = v(0.26 * c, 0.3, 0.26 * s);
    const d = norm(c, 0.15, s);
    const side = v(-s, 0, c);
    const n = norm(...cross(side, d));
    const L = 0.3;
    const W = 0.07;
    for (let ti = 0; ti < 32; ti += 1) {
      const t = ti / 31;
      for (let wi = -5; wi <= 5; wi += 1) {
        const w = wi / 5;
        const curl = 0.025 * w * w;
        const p = v(
          base[0] + d[0] * L * t + side[0] * W * Math.sin(Math.PI * t) * w + n[0] * curl,
          base[1] + d[1] * L * t - 0.1 * t * t + n[1] * curl,
          base[2] + d[2] * L * t + side[2] * W * Math.sin(Math.PI * t) * w + n[2] * curl,
        );
        pushPoint(pts, p[0], p[1], p[2], n[0], n[1], n[2], ramp, wi === 0 ? -0.25 : 0, true);
      }
    }
  }
}

function addWrapper(pts: PointSample[], ramp: ColorRamp, edgeRamp: ColorRamp, openness: number): void {
  const y0 = -0.2;
  const y1 = 0.3;
  const r0 = 0.06;
  const r1 = 0.36 * openness;
  const k = (r1 - r0) / (y1 - y0);
  const rings = 50;
  for (let i = 0; i < rings; i += 1) {
    const t = i / (rings - 1);
    const r = r0 + (r1 - r0) * t;
    const count = Math.max(8, Math.floor(170 * r));
    for (let j = 0; j < count; j += 1) {
      const ph = ((j + 0.37) / count) * Math.PI * 2;
      const c = Math.cos(ph);
      const s = Math.sin(ph);
      let y = y0 + (y1 - y0) * t;
      if (t > 0.9) y += 0.03 * Math.sin(9 * ph);
      const fold = 0.3 * (Math.abs(Math.sin(5 * ph)) - 0.6);
      const nn = norm(c, -k, s);
      const useEdge = Math.abs(Math.sin(5 * ph)) > 0.85;
      pushPoint(pts, r * c, y, r * s, nn[0], nn[1], nn[2], useEdge ? edgeRamp : ramp, fold, false);
    }
  }

  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    const sx = 0.025 * Math.cos(a);
    const sz = 0.025 * Math.sin(a);
    for (let j = 0; j < 40; j += 1) {
      const t = j / 39;
      pushPoint(
        pts,
        sx * (1 + 1.2 * t),
        -0.2 - 0.3 * t,
        sz * (1 + 1.2 * t),
        Math.cos(a),
        0,
        Math.sin(a),
        ramp,
        -0.1,
        true,
      );
    }
  }
}

function addRibbon(pts: PointSample[], ramp: ColorRamp, openness: number): void {
  const y0 = -0.2;
  const y1 = 0.3;
  const r0 = 0.06;
  const r1 = 0.36 * openness;
  const k = (r1 - r0) / (y1 - y0);
  const by = -0.12;
  const br = r0 + k * (by - y0) + 0.01;

  for (let j = 0; j < 90; j += 1) {
    const ph = (j / 90) * Math.PI * 2;
    for (const dy of [-0.012, 0, 0.012]) {
      pushPoint(
        pts,
        br * Math.cos(ph),
        by + dy,
        br * Math.sin(ph),
        Math.cos(ph),
        0,
        Math.sin(ph),
        ramp,
        0,
        false,
      );
    }
  }

  const knot = v(0, by, br + 0.01);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 70; j += 1) {
      const a = (j / 70) * Math.PI * 2;
      const lx = side * (0.07 + 0.07 * Math.cos(a));
      const ly = 0.04 * Math.sin(a) + 0.02 * (0.07 + 0.07 * Math.cos(a)) / 0.14;
      for (const fill of [1, 0.7]) {
        pushPoint(
          pts,
          knot[0] + lx * fill,
          knot[1] + ly * fill,
          knot[2] + 0.01,
          side * 0.3,
          0.2,
          0.93,
          ramp,
          0.1,
          true,
        );
      }
    }
    for (let j = 0; j < 30; j += 1) {
      const t = j / 29;
      pushPoint(
        pts,
        knot[0] + side * 0.06 * t,
        knot[1] - 0.15 * t,
        knot[2] + 0.015,
        side * 0.2,
        0,
        0.98,
        ramp,
        -0.05 + 0.05 * Math.sin(t * 9),
        true,
      );
    }
  }

  for (const dx of [-0.01, 0, 0.01]) {
    pushPoint(pts, dx, by, knot[2] + 0.02, 0, 0, 1, ramp, 0.2, true, "@");
  }
}

function addBabyBreath(pts: PointSample[], rnd: () => number): void {
  for (let i = 0; i < 90; i += 1) {
    const a = rnd() * Math.PI * 2;
    const el = 0.3 + rnd() * 1.1;
    const rr = 0.4 + rnd() * 0.18;
    const x = rr * Math.cos(a) * Math.cos(el);
    const y = 0.12 + rr * Math.sin(el);
    const z = rr * Math.sin(a) * Math.cos(el);
    const phase = rnd() * Math.PI * 2;
    pushPoint(pts, x, y, z, 0, 1, 0, solidRamp([255, 255, 255], 4), 0.35, true, phase > Math.PI ? "*" : "·");
  }
}

function toFlowerHead(spec: FlowerSpec, index: number, rnd: () => number): FlowerHead {
  return {
    position: spec.position,
    kind: spec.kind,
    petalRamp: spec.petalRamp,
    centerRamp: spec.kind === "tulip" || spec.kind === "lavender" ? null : spec.centerRamp,
    petalCount: spec.petalCount,
    radius: flowerRadiusFor(spec.kind, spec.scale, rnd),
    seed: rnd() * Math.PI * 2 + index,
  };
}

function buildParticles(preset: BouquetPreset, rnd: () => number): AmbientParticle[] {
  const out: AmbientParticle[] = [];
  for (const group of preset.particles) {
    for (let i = 0; i < group.count; i += 1) {
      out.push({
        kind: group.kind,
        color: group.color,
        seed: Math.floor(rnd() * 100000) + i * 17,
      });
    }
  }
  if (preset.fallingPetals) {
    for (let i = 0; i < 22; i += 1) {
      out.push({
        kind: "petal",
        color: preset.flowers[i % preset.flowers.length]?.petalRamp.at(-1) ?? [255, 180, 210],
        seed: Math.floor(rnd() * 100000) + 900 + i,
      });
    }
  }
  return out;
}

export function buildBouquetScene(preset: BouquetPreset, overrides: BouquetOverrides = {}): BouquetScene {
  const rnd = mulberry32(hashSeed(preset.id) ^ 0x21);
  const points: PointSample[] = [];
  const flowers: FlowerHead[] = [];

  const ribbonRamp = overrides.ribbonColor ? solidRamp(overrides.ribbonColor) : preset.ribbon.ramp;
  const wrapperRamp = overrides.wrapperColor ? solidRamp(overrides.wrapperColor) : preset.wrapper.ramp;

  for (const flower of preset.flowers) {
    const axis = norm(flower.position[0], flower.position[1] - NECK[1], flower.position[2]);
    addStem(points, flower.position, axis, preset.stemRamp);
    flowers.push(toFlowerHead(flower, flowers.length, rnd));
  }

  addLeaves(points, preset.foliage.ramp, preset.foliage.count);
  addWrapper(points, wrapperRamp, preset.wrapper.edgeRamp, preset.wrapper.openness);
  addRibbon(points, ribbonRamp, preset.wrapper.openness);
  if (preset.babyBreath) addBabyBreath(points, rnd);

  return {
    points,
    flowers,
    particles: buildParticles(preset, rnd),
    dedication: overrides.dedication ?? preset.dedication,
    dedicationSub: overrides.dedicationSub ?? preset.dedicationSub,
    background: preset.background,
  };
}

export function rampPreviewColor(ramp: ColorRamp): Rgb {
  return ramp[Math.min(ramp.length - 1, Math.floor(ramp.length * 0.75))] ?? [255, 255, 255];
}
