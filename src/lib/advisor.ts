// Team advisor: scores a hand-picked trio with the page's own rules and suggests a better order or member.
// Everything here is a SYSTEM RULE (not from a source) and the UI must label it that way.
import { CH } from "../data/characters";
import { TEAMS } from "../data/allTeams";
import type { Character } from "../data/types";
import { CHM, own, tierRank } from "./core";
import { st } from "./store";

export interface ScoreLine {
  label: string;
  pts: number;
}
export interface TeamScore {
  m: string[];
  total: number;
  lines: ScoreLine[];
}

const MAIN_ROLE: Record<string, number> = { Vanguard: 3, Versatile: 2, Support: 0 };
const SUP_ROLE: Record<string, number> = { Support: 3, Versatile: 2, Vanguard: 1 };
const ROLE_TH: Record<string, string> = { Vanguard: "Vanguard", Versatile: "Versatile", Support: "Support" };

/** Tier points: S 3, S/A 2.5, A 2, B 1, only on Kaiden.gg 2, no tier 1 */
function tierPts(c: Character) {
  return ({ 1: 3, 1.5: 2.5, 2: 2, 3: 1, 4: 2, 5: 1 } as Record<number, number>)[tierRank(c)] ?? 1;
}

export function scoreTeam(m: string[]): TeamScore {
  const C = m.map((n) => CHM[n]);
  const lines: ScoreLine[] = [];
  lines.push({ label: `ตัวหลัก ${C[0].n} เป็น ${ROLE_TH[C[0].role]}`, pts: MAIN_ROLE[C[0].role] });
  C.slice(1).forEach((c) => lines.push({ label: `ซัพ ${c.n} เป็น ${ROLE_TH[c.role]}`, pts: SUP_ROLE[c.role] }));
  lines.push({ label: "Tier รวมของ 3 ตัว", pts: C.reduce((a, c) => a + tierPts(c), 0) });
  const off = C.slice(1).filter((c) => c.e !== C[0].e);
  if (!off.length) lines.push({ label: `ธาตุเดียวกันทั้งทีม (${C[0].e})`, pts: 4 });
  else off.forEach((c) => lines.push({ label: `${c.n} ธาตุ ${c.e} ไม่ตรงกับตัวหลัก (${C[0].e})`, pts: -3 }));
  if (m.includes("Otoha") && off.length) lines.push({ label: "Otoha ต้องอยู่ในทีมธาตุมืดทั้ง 3 ตัว (Kaiden.gg)", pts: -3 });
  // the main must match; the two supports can be in either slot
  const sup = (x: string[]) => x.slice(1).sort().join();
  const ex = TEAMS.find((t) => t.m[0] === m[0] && sup(t.m) === sup(m));
  const same = !ex && TEAMS.find((t) => [...t.m].sort().join() === [...m].sort().join());
  if (ex) lines.push({ label: `ตรงกับทีมจากแหล่ง (${ex.s})`, pts: 5 });
  else if (same) lines.push({ label: `ตัวครบตามทีมจากแหล่ง แต่ตำแหน่งต่างไป (${same.s})`, pts: 2 });
  return { m, total: lines.reduce((a, l) => a + l.pts, 0), lines };
}

const PERMS = [
  [0, 1, 2],
  [1, 0, 2],
  [2, 0, 1],
];

/** Best arrangement: try each member as main (support order does not change the score) */
export function bestOrder(m: string[]): TeamScore {
  return PERMS.map((p) => scoreTeam(p.map((i) => m[i]))).sort((a, b) => b.total - a.total)[0];
}

export interface Swap {
  out: string;
  in: string;
  owned: boolean;
  score: TeamScore;
  gain: number;
}

/** Replace one member and keep the best order. Owned characters only when the user marked any. */
export function swaps(m: string[], base: number): { owned: Swap[]; pull: Swap[] } {
  const res: Swap[] = [];
  for (let i = 0; i < 3; i++)
    for (const c of CH) {
      if (m.includes(c.n)) continue;
      const t = [...m];
      t[i] = c.n;
      const s = bestOrder(t);
      const gain = s.total - base;
      if (gain > 0) res.push({ out: m[i], in: c.n, owned: own(c.n), score: s, gain });
    }
  res.sort((a, b) => b.gain - a.gain || tierRank(CHM[a.in]) - tierRank(CHM[b.in]));
  const pick = (L: Swap[]) => {
    const seen = new Set<string>();
    return L.filter((x) => (seen.has(x.in) ? false : (seen.add(x.in), true))).slice(0, 4);
  };
  if (!st.owned.length) return { owned: pick(res), pull: [] };
  return { owned: pick(res.filter((x) => x.owned)), pull: pick(res.filter((x) => !x.owned)).slice(0, 3) };
}

/** Source teams that share the main character, for comparison */
export function sourceTeamsFor(main: string) {
  return TEAMS.filter((t) => t.m[0] === main);
}
