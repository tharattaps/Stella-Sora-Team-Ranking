export type Element = "Aqua" | "Ignis" | "Terra" | "Ventus" | "Lux" | "Umbra";
export type Role = "Vanguard" | "Versatile" | "Support";
export type BuildRole = "Main" | "Support";

export interface Character {
  /** name */
  n: string;
  /** rarity (4 or 5 stars) */
  r: number;
  e: Element;
  role: Role;
  /** Pocket Gamer tier ("" when not listed) */
  pg: string;
  /** Kaiden.gg fallback tiers */
  kd: string[];
}

export interface Team {
  e: Element;
  /** members, first = main */
  m: string[];
  s: string;
  note: string;
  board?: string;
  /** source posts: [label, url] */
  links?: [string, string][];
}

/** Recommended potentials found on the web (names only, no grade) */
export interface Potentials {
  l: string;
  core?: number;
  p: string[];
  s: string;
}

/** A graded card from the Maygi guide image */
export interface GradedCard {
  n: string;
  lv: number;
  g: string;
  col: "gold" | "vio";
  rec?: number;
  link?: string;
}

export interface BoardRow {
  c: string;
  role: string;
  core: string[];
  cards: GradedCard[];
  note?: string;
}

/** [potential name, type] where type 1 = core (pink), 2 = purple, 3 = orange */
export type WikiCard = [string, number];
export interface WikiBuild {
  b: string;
  d: string;
  p: WikiCard[];
}
export type WikiChar = Record<BuildRole, WikiBuild[]>;

export interface Skill {
  t: "auto" | "main" | "support" | "ultimate" | string;
  n: string;
  d: string;
}

export interface BuildMember {
  n: string;
  /** role text */
  r: string;
  /** skill priority Auto/Main/Support/Ult */
  sk: string;
  /** emblem affix sets */
  em: string[];
  no?: string;
}

/** [disc name, crescendo level such as "C6" or ""] */
export type DiscRef = [string, string];

export interface Build {
  id: string;
  e: Element;
  name: string;
  tags: string[];
  team: BuildMember[];
  discs: DiscRef[];
  notes: string[];
  board?: string;
  bsrc?: string;
}

export type DiscSource = "cata" | "finale" | "event" | "limited" | "standard" | "bp";
export interface DiscInfo {
  n: string;
  e: Element | "";
}

export interface EmblemLevel {
  lv: string;
  /** [label, value or null for a "see image" row, "p" self / "team"] */
  rows: [string, number | null, string?][];
}

export type BossMode = "bb" | "fe" | "cata";
export interface Boss {
  ss: string;
  n: string;
  /** weak to */
  w: Element[];
  /** resists */
  r: Element[];
}
export interface Evidence {
  t: string;
  d: string;
  u: string;
}
