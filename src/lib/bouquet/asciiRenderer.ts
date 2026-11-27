import { paintFlowerHead } from "@/lib/bouquet/flowerHeads";
import { sampleRamp } from "@/lib/bouquet/ramps";
import type { BouquetScene, FlowerHead, ParticleKind, PointSample, Rgb } from "@/lib/bouquet/types";

const SHADE = ".:-=+*%@";
const PIVOT_Y = 0.2;
const CAM_DIST = 4.0;
const TILT = 0.3;
const SPIN_SPEED = 0.6;
const LIGHT = (() => {
  const raw: [number, number, number] = [-0.45, 0.6, 0.66];
  const m = Math.hypot(...raw) || 1;
  return [raw[0] / m, raw[1] / m, raw[2] / m] as [number, number, number];
})();

interface Cell {
  char: string;
  r: number;
  g: number;
  b: number;
  z: number;
}

const grid: Cell[] = [];
const filled: number[] = [];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function ensure(size: number): void {
  while (grid.length < size) {
    grid.push({ char: " ", r: 0, g: 0, b: 0, z: Number.NEGATIVE_INFINITY });
  }
}

function clear(): void {
  for (const index of filled) {
    const cell = grid[index];
    if (!cell) continue;
    cell.z = Number.NEGATIVE_INFINITY;
    cell.char = " ";
  }
  filled.length = 0;
}

function paint(
  cols: number,
  rows: number,
  col: number,
  row: number,
  depth: number,
  glyph: string,
  color: Rgb,
): void {
  const ix = col | 0;
  const iy = row | 0;
  if (ix < 0 || iy < 0 || ix >= cols || iy >= rows) return;
  const index = iy * cols + ix;
  const cell = grid[index];
  if (!cell || depth <= cell.z) return;
  if (cell.z === Number.NEGATIVE_INFINITY) filled.push(index);
  cell.z = depth;
  cell.char = glyph;
  cell.r = color[0];
  cell.g = color[1];
  cell.b = color[2];
}

function project(
  x: number,
  y: number,
  z: number,
  ang: number,
  cols: number,
  rows: number,
  sxScale: number,
  scale: number,
): { col: number; row: number; zt: number; f: number; fx: number; fy: number } {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const ct = Math.cos(TILT);
  const st = Math.sin(TILT);
  const xr = x * ca - z * sa;
  const zr = x * sa + z * ca;
  const yp = y - PIVOT_Y;
  const yt = yp * ct - zr * st;
  const zt = yp * st + zr * ct;
  const f = CAM_DIST / (CAM_DIST - zt);
  const cx = cols / 2;
  const cy = 1 + 0.78 * scale;
  const fx = cx + xr * f * sxScale;
  const fy = cy - yt * f * scale;
  return { col: fx | 0, row: fy | 0, zt, f, fx, fy };
}

function rotateNormal(
  nx: number,
  ny: number,
  nz: number,
  ang: number,
): [number, number, number] {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const ct = Math.cos(TILT);
  const st = Math.sin(TILT);
  const nxr = nx * ca - nz * sa;
  const nzr = nx * sa + nz * ca;
  const nyt = ny * ct - nzr * st;
  const nzt = ny * st + nzr * ct;
  return [nxr, nyt, nzt];
}

function shadeIndex(shade: string, b: number): string {
  return shade[clamp(Math.floor(b * shade.length), 0, shade.length - 1)] ?? "@";
}

function paintPoint(
  pt: PointSample,
  ang: number,
  cols: number,
  rows: number,
  sxScale: number,
  scale: number,
  time: number,
): void {
  const p = project(pt.x, pt.y, pt.z, ang, cols, rows, sxScale, scale);
  if (p.row < 0 || p.row >= rows || p.col < 0 || p.col >= cols) return;

  const [nxr, nyt, nzt] = rotateNormal(pt.nx, pt.ny, pt.nz, ang);
  let dot = nxr * LIGHT[0] + nyt * LIGHT[1] + nzt * LIGHT[2];
  if (pt.twoSided && dot < 0) dot = -dot * 0.55;
  let b = 0.25 + 0.75 * Math.max(0, dot) + pt.tone;
  b = clamp(b, 0, 0.999);

  let glyph = pt.glyph;
  if (glyph === "·" || glyph === "*") {
    const twinkle = Math.sin(time * 2 + pt.x * 7 + pt.z * 5) > 0.6;
    glyph = twinkle ? "*" : "·";
    b = twinkle ? 0.95 : 0.7;
  } else if (!glyph) {
    glyph = shadeIndex(SHADE, b);
  }

  paint(cols, rows, p.col, p.row, p.zt, glyph, sampleRamp(pt.ramp, b));
}

function paintFlower(
  flower: FlowerHead,
  ang: number,
  cols: number,
  rows: number,
  sxScale: number,
  scale: number,
): void {
  const [x, y, z] = flower.position;
  const p = project(x, y, z, ang, cols, rows, sxScale, scale);
  const rx = flower.radius * p.f * sxScale;
  const ry = flower.radius * p.f * scale;
  paintFlowerHead(flower, p.fx, p.fy, p.zt, rx, ry, ang, (col, row, depth, glyph, color) => {
    paint(cols, rows, col, row, depth, glyph, color);
  });
}

function particleGlyph(kind: ParticleKind, phase: number): string {
  if (kind === "heart") return phase > 0.5 ? "*" : "♥";
  if (kind === "petal") return phase > 0.66 ? "," : phase > 0.33 ? "." : "*";
  if (kind === "pollen") return "+";
  return phase > 0.7 ? "*" : "·";
}

function paintParticles(
  scene: BouquetScene,
  time: number,
  ang: number,
  cols: number,
  rows: number,
  sxScale: number,
  scale: number,
): void {
  for (const particle of scene.particles) {
    const seed = particle.seed;
    const drift = (time * 0.15 + seed * 0.07) % 1;
    const x = ((seed * 37) % 100) / 100 - 0.5;
    const z = ((seed * 19) % 100) / 100 - 0.5;
    let y = 1.1 - drift * 2.2;
    if (particle.kind === "heart") y = -0.15 + drift * 1.55;
    if (particle.kind === "star") y = ((seed * 13) % 100) / 100 * 1.8 - 0.4;
    if (particle.kind === "petal") y = 1.0 - drift * 2.0;
    const wobble = Math.sin(time * 1.4 + seed) * 0.12;
    const p = project(x * 2.2 + wobble, y, z * 2.0, ang * 0.25, cols, rows, sxScale * 0.85, scale * 0.85);
    const phase = (Math.sin(time * 3 + seed) + 1) * 0.5;
    if (particle.kind === "star" && phase < 0.35) continue;
    paint(cols, rows, p.col, p.row, p.zt - 40, particleGlyph(particle.kind, phase), particle.color);
  }
}

export function renderBouquetAscii(
  ctx: CanvasRenderingContext2D,
  scene: BouquetScene,
  cols: number,
  rows: number,
  cellW: number,
  cellH: number,
  font: string,
  time: number,
  options: { hideDedication?: boolean; halo?: boolean | "strong"; boost?: boolean } = {},
): void {
  ensure(cols * rows);
  clear();

  const viewRows = rows - 2;
  const scale = Math.max(1, Math.min((viewRows - 2) / 1.45, (cols - 2) / 2.7));
  const sxScale = scale * 2;
  const ang = time * SPIN_SPEED;

  for (const pt of scene.points) {
    paintPoint(pt, ang, cols, viewRows, sxScale, scale, time);
  }

  for (const flower of scene.flowers) {
    paintFlower(flower, ang, cols, viewRows, sxScale, scale);
  }

  paintParticles(scene, time, ang, cols, viewRows, sxScale, scale);

  const width = cols * cellW;
  const height = rows * cellH;
  if (scene.background === "transparent") {
    ctx.clearRect(0, 0, width, height);
  } else {
    ctx.fillStyle = scene.background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  const slots = filled.slice().sort((a, b) => {
    const ca = grid[a]!;
    const cb = grid[b]!;
    return ca.r - cb.r || ca.g - cb.g || ca.b - cb.b;
  });

  if (options.halo) {
    const strong = options.halo === "strong";
    ctx.fillStyle = strong ? "rgba(0, 0, 0, 1)" : "rgba(4, 2, 4, 0.92)";
    const offsets = strong
      ? ([
          [-3, 0],
          [3, 0],
          [0, -3],
          [0, 3],
          [-2, 0],
          [2, 0],
          [0, -2],
          [0, 2],
          [-2, -2],
          [2, -2],
          [-2, 2],
          [2, 2],
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ] as const)
      : ([
          [-2, 0],
          [2, 0],
          [0, -2],
          [0, 2],
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ] as const);
    for (const index of slots) {
      const cell = grid[index]!;
      if (cell.char === " ") continue;
      const x = (index % cols) * cellW;
      const y = Math.floor(index / cols) * cellH;
      for (const [dx, dy] of offsets) {
        ctx.fillText(cell.char, x + dx, y + dy);
      }
    }
  }

  let current = "";
  for (const index of slots) {
    const cell = grid[index]!;
    if (cell.char === " ") continue;
    const boost = options.boost ? 1.45 : 1;
    const r = Math.min(255, (cell.r * boost) | 0);
    const g = Math.min(255, (cell.g * boost) | 0);
    const b = Math.min(255, (cell.b * boost) | 0);
    const key = `${r},${g},${b}`;
    if (key !== current) {
      current = key;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
    }
    ctx.fillText(cell.char, (index % cols) * cellW, Math.floor(index / cols) * cellH);
  }

  if (scene.background === "transparent" || options.hideDedication) return;

  const family = font.replace(/^\d+px\s/, "");
  const baseY = (rows - 1.6) * cellH;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const shift = Math.floor(time * 6);
  const msg = scene.dedication;
  const startX = (cols * cellW) / 2 - (msg.length * cellW) / 2;
  ctx.font = `bold ${Math.max(12, cellH)}px ${family}`;
  for (let i = 0; i < msg.length; i += 1) {
    const hue = 200 + ((i + shift) % 7) * 8;
    ctx.fillStyle = `rgb(${hue},${140 + (i % 3) * 20},${180 + (i % 5) * 10})`;
    ctx.fillText(msg[i]!, startX + i * cellW + cellW / 2, baseY);
  }
  ctx.fillStyle = "rgba(200,190,210,0.75)";
  ctx.font = `${Math.max(10, cellH - 2)}px ${family}`;
  ctx.fillText(scene.dedicationSub, (cols * cellW) / 2, baseY + cellH * 1.15);
}
