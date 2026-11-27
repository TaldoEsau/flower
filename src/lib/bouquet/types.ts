export type Rgb = [number, number, number];

/** Shade ramp: darker → brighter RGB samples. */
export type ColorRamp = Rgb[];

export type BouquetCategory =
  | "signature"
  | "classic"
  | "radial"
  | "architectural"
  | "filler"
  | "exotic";

export type FlowerHeadKind =
  | "disc"
  | "crystal"
  // clássicas
  | "rose"
  | "peony"
  | "ranunculus"
  | "dahlia"
  | "hydrangea"
  | "carnation"
  | "chrysanthemum"
  | "camellia"
  | "gardenia"
  | "lisianthus"
  // radiais
  | "sunflower"
  | "daisy"
  | "gerbera"
  | "echinacea"
  | "aster"
  | "cosmos"
  | "zinnia"
  | "calendula"
  | "chamomile"
  | "anemone"
  // alongadas
  | "tulip"
  | "lily"
  | "calla"
  | "phalaenopsis"
  | "cymbidium"
  | "iris"
  | "gladiolus"
  | "snapdragon"
  | "delphinium"
  | "amaryllis"
  // preenchimento
  | "gypsophila"
  | "lavender"
  | "freesia"
  | "alstroemeria"
  | "statice"
  | "astilbe"
  | "waxflower"
  | "veronica"
  | "spray_rose"
  | "jasmine"
  // exóticas
  | "protea"
  | "strelitzia"
  | "anthurium"
  | "hibiscus"
  | "poppy"
  | "sakura"
  | "magnolia"
  | "narcissus"
  | "hyacinth"
  | "everlasting";

export type ParticleKind = "star" | "pollen" | "heart" | "petal";

export interface FlowerHead {
  position: [number, number, number];
  kind: FlowerHeadKind;
  petalRamp: ColorRamp;
  centerRamp: ColorRamp | null;
  petalCount: number;
  radius: number;
  seed: number;
}

export interface PointSample {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  ramp: ColorRamp;
  tone: number;
  twoSided: boolean;
  glyph: string | null;
}

export interface AmbientParticle {
  kind: ParticleKind;
  color: Rgb;
  seed: number;
}

export interface BouquetScene {
  points: PointSample[];
  flowers: FlowerHead[];
  particles: AmbientParticle[];
  dedication: string;
  dedicationSub: string;
  background: string;
}

export interface WrapperStyle {
  ramp: ColorRamp;
  edgeRamp: ColorRamp;
  openness: number;
}

export interface RibbonStyle {
  ramp: ColorRamp;
}

export interface FoliageStyle {
  ramp: ColorRamp;
  count: number;
}

export interface FlowerSpec {
  kind: FlowerHeadKind;
  position: [number, number, number];
  scale: number;
  petalRamp: ColorRamp;
  centerRamp: ColorRamp;
  petalCount: number;
}

export interface BouquetPreset {
  id: string;
  title: string;
  subtitle: string;
  category: BouquetCategory;
  accent: string;
  dedication: string;
  dedicationSub: string;
  flowers: FlowerSpec[];
  foliage: FoliageStyle;
  wrapper: WrapperStyle;
  ribbon: RibbonStyle;
  stemRamp: ColorRamp;
  particles: Array<{ kind: ParticleKind; color: Rgb; count: number }>;
  background: string;
  babyBreath: boolean;
  fallingPetals: boolean;
}

export interface BouquetOverrides {
  dedication?: string;
  dedicationSub?: string;
  ribbonColor?: Rgb;
  wrapperColor?: Rgb;
  speed?: number;
}

export const CATEGORY_LABELS: Record<BouquetCategory, string> = {
  signature: "Assinatura",
  classic: "Clássicas",
  radial: "Radiais",
  architectural: "Arquitetônicas",
  filler: "Preenchimento",
  exotic: "Exóticas",
};
