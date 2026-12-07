// Team damage for the advisor. Kaede, Leafia and Karin use the full calculator model (calcModel.js).
// Everyone else gets a rough estimate: skill multipliers parsed from the wiki text x how often each skill is used.
// Both are SYSTEM ASSUMPTIONS and the UI must label them that way.
import { SK } from "../data/skills";
import type { BuildRole } from "../data/types";
import { CALC, calcState, runCalc } from "./core";
import { st } from "./store";

export type SkillType = "auto" | "main" | "support" | "ult";

export interface SkillMult {
  t: SkillType;
  n: string;
  /** sum of single-target multipliers, in multiples of ATK */
  single: number;
  /** part of `single` that is AoE */
  aoe: number;
}

const RE = /((?:[\d.]+% ?(?:x ?\d+)?(?:,| and|, and)? ?)+)of ATK as ([^.;]*?DMG)/g;
const NUM = /([\d.]+)% ?(?:x ?(\d+))?/g;

/** Parse "692% x3 and 605% x3 of ATK as AoE Aqua Skill DMG" style text. Mark DMG is skipped (it needs a Mark proc). */
export function parseMult(d: string) {
  let single = 0;
  let aoe = 0;
  for (const m of d.matchAll(RE)) {
    if (/Mark/.test(m[2])) continue;
    let v = 0;
    for (const x of m[1].matchAll(NUM)) v += (parseFloat(x[1]) / 100) * (x[2] ? +x[2] : 1);
    single += v;
    if (/AoE/.test(m[2])) aoe += v;
  }
  return { single, aoe };
}

const cache: Record<string, SkillMult[]> = {};
export function skillMults(ch: string): SkillMult[] {
  return (cache[ch] ??= (SK[ch] || []).map((s) => ({ t: (s.t === "ultimate" ? "ult" : s.t) as SkillType, n: s.n, ...parseMult(s.d) })));
}

/** Estimate assumptions (uses per 60s). Editable, stored in st.ef */
export const EST: [string, string, number][] = [
  ["am", "ตัวหลัก: คอมโบตีปกติครบชุด (ครั้ง/60 วิ)", 8],
  ["mm", "ตัวหลัก: ใช้สกิลหลัก (ครั้ง/60 วิ)", 4],
  ["um", "ตัวหลัก: ใช้อัลติ (ครั้ง/60 วิ)", 1],
  ["ss", "ซัพ: ใช้สกิลซัพ (ครั้ง/60 วิ)", 4],
  ["us", "ซัพ: ใช้อัลติ (ครั้ง/60 วิ)", 1],
  ["n", "จำนวนศัตรูในโหมดหลายตัว (ท่า AoE)", 3],
];

export function estP(): Record<string, number> {
  const P: Record<string, number> = {};
  EST.forEach(([k, , v]) => (P[k] = st.ef?.[k] ?? v));
  return P;
}

const USE: Record<BuildRole, [SkillType, string][]> = {
  Main: [
    ["auto", "am"],
    ["main", "mm"],
    ["ult", "um"],
  ],
  Support: [
    ["support", "ss"],
    ["ult", "us"],
  ],
};

export interface DmgRow {
  n: string;
  t: SkillType;
  val: number;
  note: string;
}
export interface MemberDmg {
  n: string;
  role: BuildRole;
  how: "calc" | "est";
  total: number;
  rows: DmgRow[];
  /** skills that are used but have no multiplier in the text */
  miss: string[];
}

export function memberDamage(n: string, role: BuildRole, single: boolean): MemberDmg {
  if (CALC[n]) {
    const { P, L } = calcState(n, role, single);
    const r = runCalc(n, role, L, P, single);
    return { n, role, how: "calc", total: r.total, rows: r.rows.map((x) => ({ n: x.n, t: x.cat === "skill" ? (role === "Main" ? "main" : "support") : (x.cat as SkillType), val: x.val, note: "" })), miss: [] };
  }
  const P = estP();
  const S = skillMults(n);
  const rows: DmgRow[] = [];
  const miss: string[] = [];
  for (const [t, pk] of USE[role]) {
    const s = S.find((x) => x.t === t);
    if (!s) continue;
    if (!s.single) {
      miss.push(s.n);
      continue;
    }
    const per = single ? s.single : s.single + s.aoe * (P.n - 1);
    rows.push({ n: s.n, t, val: per * P[pk], note: `${per.toFixed(2)} × ${P[pk]} ครั้ง` });
  }
  return { n, role, how: "est", total: rows.reduce((a, x) => a + x.val, 0), rows, miss };
}

export function teamDamage(m: string[], single: boolean) {
  const M = m.map((n, j) => memberDamage(n, j ? "Support" : "Main", single));
  return { M, total: M.reduce((a, x) => a + x.total, 0) };
}
