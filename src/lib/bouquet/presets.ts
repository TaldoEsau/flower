import {
  BLACK_WRAP,
  CREAM,
  CYAN,
  DARK_CENTER,
  GOLD,
  GREENS,
  HOLO,
  KRAFT,
  MAGENTA,
  MIDNIGHT,
  MINT,
  NAVY,
  OLIVE,
  ORANGE,
  PAPER,
  PINK,
  PURPLE,
  RED,
  RIBBON_PINK,
  RIBBON_RED,
  ROSE_WRAP,
  SILVER,
  WHITE,
  YELLOW,
  solidRamp,
} from "@/lib/bouquet/ramps";
import { SPECIES_PRESETS } from "@/lib/bouquet/species";
import type { BouquetPreset, FlowerSpec, Rgb } from "@/lib/bouquet/types";

const R = (r: number, g: number, b: number): Rgb => [r, g, b];

function fibHeads(
  count: number,
  kinds: FlowerSpec["kind"][],
  petals: ReturnType<typeof solidRamp>[],
  centers: ReturnType<typeof solidRamp>[],
  petalCounts: number[],
  scale = 1,
): FlowerSpec[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const C: [number, number, number] = [0, 0.12, 0];
  const D = 0.64;
  const flowers: FlowerSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    const el = ((88 - 60 * Math.sqrt(i / Math.max(1, count - 1))) * Math.PI) / 180;
    const az = i * golden;
    const dx = Math.cos(el) * Math.cos(az);
    const dy = Math.sin(el);
    const dz = Math.cos(el) * Math.sin(az);
    const jitter = 0.92 + ((i * 17) % 13) / 100;
    flowers.push({
      kind: kinds[i % kinds.length]!,
      position: [C[0] + dx * D * jitter, C[1] + dy * D * jitter, C[2] + dz * D * jitter],
      scale: (0.92 + (i % 3) * 0.06) * scale,
      petalRamp: petals[i % petals.length]!,
      centerRamp: centers[i % centers.length]!,
      petalCount: petalCounts[i % petalCounts.length]!,
    });
  }
  return flowers;
}

const SIGNATURE_PRESETS: readonly BouquetPreset[] = [
  {
    id: "classic-rose-mix",
    title: "Clássico romântico",
    subtitle: "Rosas, lilás e dourado",
    category: "signature",
    accent: "#fb7185",
    dedication: "for you ♥",
    dedicationSub: "com carinho",
    background: "#07060d",
    stemRamp: GREENS,
    foliage: { ramp: GREENS, count: 8 },
    wrapper: { ramp: PAPER, edgeRamp: SILVER, openness: 1 },
    ribbon: { ramp: RIBBON_PINK },
    babyBreath: true,
    fallingPetals: false,
    flowers: fibHeads(
      10,
      ["disc", "disc", "tulip", "disc", "disc", "disc", "tulip", "disc", "disc", "disc"],
      [WHITE, PINK, RED, PURPLE, YELLOW, ORANGE, PINK, WHITE, PURPLE, YELLOW],
      [GOLD, GOLD, DARK_CENTER, GOLD, DARK_CENTER, DARK_CENTER, GOLD, GOLD, GOLD, DARK_CENTER],
      [13, 8, 5, 6, 7, 12, 5, 9, 11, 8],
    ),
    particles: [
      { kind: "heart", color: R(255, 120, 160), count: 18 },
      { kind: "star", color: R(230, 230, 255), count: 24 },
    ],
  },
  {
    id: "crimson-roses",
    title: "Rosas carmim",
    subtitle: "Espiral vermelha densa",
    category: "signature",
    accent: "#ef4444",
    dedication: "always yours",
    dedicationSub: "vermelho eterno",
    background: "#08060a",
    stemRamp: GREENS,
    foliage: { ramp: GREENS, count: 10 },
    wrapper: { ramp: BLACK_WRAP, edgeRamp: GOLD, openness: 0.95 },
    ribbon: { ramp: RIBBON_RED },
    babyBreath: false,
    fallingPetals: false,
    flowers: fibHeads(9, ["rose"], [RED, solidRamp([160, 20, 40]), solidRamp([220, 60, 70])], [DARK_CENTER, GOLD], [10, 9, 11], 1.05),
    particles: [
      { kind: "pollen", color: R(255, 140, 120), count: 14 },
      { kind: "star", color: R(255, 210, 160), count: 16 },
    ],
  },
  {
    id: "sunflower-bundle",
    title: "Campo de girassóis",
    subtitle: "Discos âmbar e pétalas ouro",
    category: "signature",
    accent: "#f59e0b",
    dedication: "sunshine",
    dedicationSub: "para aquecer o dia",
    background: "#0a0906",
    stemRamp: GREENS,
    foliage: { ramp: GREENS, count: 8 },
    wrapper: { ramp: KRAFT, edgeRamp: DARK_CENTER, openness: 1 },
    ribbon: { ramp: YELLOW },
    babyBreath: false,
    fallingPetals: false,
    flowers: fibHeads(5, ["sunflower"], [YELLOW, ORANGE, GOLD], [DARK_CENTER], [14, 12, 13], 1.15),
    particles: [
      { kind: "pollen", color: R(255, 220, 120), count: 26 },
      { kind: "star", color: R(255, 240, 200), count: 10 },
    ],
  },
  {
    id: "lavender-meadow",
    title: "Lavanda & silvestres",
    subtitle: "Espigas altas e margaridas",
    category: "signature",
    accent: "#a78bfa",
    dedication: "breathe easy",
    dedicationSub: "campo ao entardecer",
    background: "#08070f",
    stemRamp: OLIVE,
    foliage: { ramp: OLIVE, count: 12 },
    wrapper: { ramp: CREAM, edgeRamp: PAPER, openness: 1.02 },
    ribbon: { ramp: PURPLE },
    babyBreath: true,
    fallingPetals: false,
    flowers: [
      ...fibHeads(6, ["lavender"], [PURPLE, solidRamp([130, 90, 200])], [PURPLE], [1], 0.95),
      ...fibHeads(4, ["disc"], [WHITE, solidRamp([220, 230, 255])], [GOLD, CYAN], [9, 8], 0.75).map((f, i) => ({
        ...f,
        position: [f.position[0] * 0.7, f.position[1] * 0.85 + 0.05, f.position[2] * 0.7] as [number, number, number],
        scale: f.scale * (0.7 + i * 0.05),
      })),
    ],
    particles: [
      { kind: "pollen", color: R(210, 190, 255), count: 20 },
      { kind: "star", color: R(200, 210, 255), count: 14 },
    ],
  },
  {
    id: "sakura-peony",
    title: "Sakura & peônias",
    subtitle: "Pétalas caindo no ar",
    category: "signature",
    accent: "#f9a8d4",
    dedication: "bloom with me",
    dedicationSub: "primavera eterna",
    background: "#0c080c",
    stemRamp: GREENS,
    foliage: { ramp: GREENS, count: 8 },
    wrapper: { ramp: ROSE_WRAP, edgeRamp: PINK, openness: 1 },
    ribbon: { ramp: WHITE },
    babyBreath: true,
    fallingPetals: true,
    flowers: fibHeads(7, ["peony", "disc", "peony"], [PINK, WHITE, solidRamp([255, 150, 190])], [WHITE, GOLD], [12, 10, 11], 1.05),
    particles: [
      { kind: "petal", color: R(255, 180, 210), count: 28 },
      { kind: "star", color: R(255, 240, 250), count: 10 },
    ],
  },
  {
    id: "neon-cyber-bouquet",
    title: "Buquê cósmico",
    subtitle: "Cristais neon bioluminescentes",
    category: "signature",
    accent: "#22d3ee",
    dedication: "signal locked",
    dedicationSub: "neon forever",
    background: "#04030a",
    stemRamp: MINT,
    foliage: { ramp: MINT, count: 7 },
    wrapper: { ramp: HOLO, edgeRamp: CYAN, openness: 0.98 },
    ribbon: { ramp: MAGENTA },
    babyBreath: true,
    fallingPetals: false,
    flowers: fibHeads(7, ["crystal"], [CYAN, MAGENTA, PURPLE, WHITE], [WHITE, CYAN], [6, 5, 7], 1.0),
    particles: [
      { kind: "star", color: R(180, 240, 255), count: 36 },
      { kind: "pollen", color: R(255, 80, 220), count: 16 },
    ],
  },
  {
    id: "spring-tulips",
    title: "Tulipas da primavera",
    subtitle: "Cálice alongado em cores vivas",
    category: "signature",
    accent: "#fb923c",
    dedication: "spring mail",
    dedicationSub: "sete tulipas",
    background: "#080a08",
    stemRamp: GREENS,
    foliage: { ramp: GREENS, count: 12 },
    wrapper: { ramp: PAPER, edgeRamp: SILVER, openness: 1 },
    ribbon: { ramp: MINT },
    babyBreath: false,
    fallingPetals: false,
    flowers: fibHeads(7, ["tulip"], [ORANGE, PINK, YELLOW, RED, ORANGE, PINK, YELLOW], [GOLD], [5], 1.08),
    particles: [
      { kind: "pollen", color: R(255, 230, 150), count: 14 },
      { kind: "star", color: R(220, 255, 230), count: 12 },
    ],
  },
  {
    id: "midnight-starlight",
    title: "Loves me noturno",
    subtitle: "Margaridas e corações subindo",
    category: "signature",
    accent: "#93c5fd",
    dedication: "loves me",
    dedicationSub: "sob as estrelas",
    background: "#050714",
    stemRamp: NAVY,
    foliage: { ramp: NAVY, count: 8 },
    wrapper: { ramp: MIDNIGHT, edgeRamp: SILVER, openness: 0.98 },
    ribbon: { ramp: SILVER },
    babyBreath: true,
    fallingPetals: false,
    flowers: fibHeads(
      8,
      ["disc", "disc", "rose", "disc"],
      [WHITE, WHITE, NAVY, WHITE, solidRamp([70, 110, 220]), WHITE],
      [GOLD, GOLD, GOLD, GOLD],
      [11, 10, 8, 12],
      0.98,
    ),
    particles: [
      { kind: "heart", color: R(255, 100, 140), count: 20 },
      { kind: "star", color: R(200, 220, 255), count: 30 },
    ],
  },
];

export const BOUQUET_PRESETS: readonly BouquetPreset[] = [...SIGNATURE_PRESETS, ...SPECIES_PRESETS];

export function getBouquetPreset(id: string | null | undefined): BouquetPreset {
  return BOUQUET_PRESETS.find((item) => item.id === id) ?? BOUQUET_PRESETS[0]!;
}
