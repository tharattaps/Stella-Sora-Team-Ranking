import type { BuildRole } from "../data/types";

export type CalcLevels = Record<string, number>;
export type CalcParams = Record<string, number>;

export interface CalcRow {
  n: string;
  cat: "auto" | "skill" | "ult";
  val: number;
}

export interface CalcResult {
  rows: CalcRow[];
  total: number;
  team: string[];
  skip: string[];
  B: Record<string, number>;
}

export interface GuideCard {
  n: string;
  /** 1 = core, 2 = purple, 3 = orange */
  t: number;
  /** % damage lost without this card */
  g: number;
  rec: string;
  lvl: number;
}

export interface Guide {
  which: 1 | 2;
  t1: number;
  t2: number;
  base: number;
  cards: GuideCard[];
  bname: string;
  bdesc: string;
}

export const CALC: Record<string, Record<BuildRole, unknown>>;
export function runCalc(ch: string, role: BuildRole, L: CalcLevels, P: CalcParams, single: boolean): CalcResult;
export function defP(ch: string, role: BuildRole): CalcParams;
export function sysGuide(ch: string, role: BuildRole, P: CalcParams, single: boolean): Guide;
