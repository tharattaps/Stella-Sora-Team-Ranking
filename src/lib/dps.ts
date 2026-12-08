// DPS build calculator: a SYSTEM ESTIMATE built from wiki skill text + gachawiki potential cards.
// Pure functions (no store), so tools can test them in Node. Discs, Harmony and real stats are not modelled.
import { SK } from "../data/skills";
import { POTS, type PotCard } from "../data/potentials";

export type Role = "Main" | "Support";
export type Cat = "auto" | "skill" | "ult" | "mark";
export const CATS: Cat[] = ["auto", "skill", "ult", "mark"];
export const CAT_LABEL: Record<Cat, string> = { auto: "Auto", skill: "Skill", ult: "Ulti", mark: "Mark" };

/** Assumptions (uses per 60 s and the rest). Same defaults as the team estimate. */
export interface DpsP {
  am: number;
  mm: number;
  um: number;
  ss: number;
  us: number;
  n: number;
  /** share of time a conditional buff is up */
  up: number;
  /** base crit rate / crit dmg (%) */
  cr: number;
  cd: number;
}
export const DPS_DEF: DpsP = { am: 8, mm: 4, um: 1, ss: 4, us: 1, n: 3, up: 0.6, cr: 20, cd: 50 };

const ELEM = "(?:Aqua|Ignis|Terra|Ventus|Lux|Umbra)";

/** Text of a card at a level (1..6). Cores have one value. */
export function cardText(c: PotCard, lv: number) {
  const i = Math.max(0, Math.min(5, lv - 1));
  return c.d.replace(/&Param(\d+)&/g, (_, n) => {
    const p = c.p[+n - 1];
    if (p == null) return "?";
    if (typeof p === "string") return p;
    const v = p.v[Math.min(i, p.v.length - 1)];
    return v + (p.pct ? "%" : "");
  });
}

export interface Hit {
  cat: Cat;
  /** multiple of ATK per trigger, single target */
  mult: number;
  aoe: boolean;
  /** triggers per 60 s key or a number */
  per: keyof DpsP | number;
}
export type Stat = "atk" | "dmg" | "auto" | "skill" | "ult" | "mark" | "cr" | "cd" | "vuln";
export interface Buff {
  stat: Stat;
  /** percent, already times stacks and uptime */
  v: number;
  scope: "self" | "main" | "team";
}
export interface Effect {
  hits: Hit[];
  buffs: Buff[];
  /** human readable parts that were counted */
  notes: string[];
}

const sentences = (t: string) => t.split(/(?<=\.)\s+(?=[A-Z])/);

function trigger(s: string, whole: string, role: Role, cat: Cat | null): keyof DpsP | number {
  const test = (x: string): keyof DpsP | null => {
    if (/\(Ultimate\)/.test(x)) return role === "Main" ? "um" : "us";
    if (/\(Support Skill\)/.test(x)) return "ss";
    if (/\(Main Skill\)/.test(x)) return "mm";
    return null;
  };
  const t = test(s) ?? (cat === "ult" ? (role === "Main" ? "um" : "us") : null);
  if (t) return t;
  if (/once (?:per|every) (?:second|sec)|Crit Hit|deals DMG to a target/.test(s)) return 30;
  if (cat === "auto" || /Auto Attack|strike/i.test(s)) return role === "Main" ? "am" : 0;
  return test(whole) ?? (role === "Main" ? "mm" : "ss");
}

/** "every N s": a cap, ticks for a duration, or a plain timer. Returns [hits per trigger, trigger] */
function timing(s: string, whole: string, role: Role, cat: Cat): [number, keyof DpsP | number] {
  const ev = s.match(/every ([\d.]+) ?s(?:ec)?\b/);
  if (!ev) return [1, trigger(s, whole, role, cat)];
  const N = +ev[1];
  if (/once every|up to once/.test(s)) return [1, Math.min(60 / N, 30)];
  const dur = s.match(/(?:for a total of|for|lasting) ([\d.]+) ?s\b/);
  if (dur) return [+dur[1] / N, trigger(s, whole, role, cat)];
  if (N < 1) return [4, trigger(s, whole, role, cat)];
  return [1, 60 / N];
}

/** sum of "433% and 562%" / "99% of ATK x3" / "245% x4" inside one hit phrase */
function sumPct(chunk: string, tailX?: string) {
  let v = 0;
  for (const x of chunk.matchAll(/([\d.]+)% ?(?:x ?(\d+))?/g)) v += (+x[1] / 100) * (x[2] ? +x[2] : 1);
  return v * (tailX ? +tailX : 1);
}

const HIT = new RegExp(
  `((?:[\\d.]+% ?(?:x ?\\d+)?(?:,| and|, and)? ?)+)of ATK(?: x ?(\\d+))? as ((?:AoE )?(?:${ELEM} )?(?:Auto Attack |Skill |Ultimate |Mark |Minion )?DMG)`,
  "g",
);

function catOf(s: string): Cat | null {
  if (/Mark DMG|Mark:? \w* ?DMG/.test(s)) return "mark";
  if (/Auto Attack DMG/.test(s)) return "auto";
  if (/Ultimate DMG/.test(s)) return "ult";
  if (/Skill DMG/.test(s)) return "skill";
  return null;
}

function scopeOf(pre: string): Buff["scope"] {
  if (/squad|all |allies|Trekkers'|team/i.test(pre)) return "team";
  if (/main (?:\w+ )?Trekker/i.test(pre)) return "main";
  return "self";
}

function statOf(what: string): Stat | null {
  if (/Minion|Shield|Healing|Movement SPD|ATK SPD|Attack Range|HP|Shield|Energy|duration|Interval|Cooldown|DEF/i.test(what)) return null;
  if (/DMG Taken/i.test(what)) return "vuln";
  if (/Crit Rate/i.test(what)) return "cr";
  if (/Crit DMG/i.test(what)) return "cd";
  if (/Mark DMG/.test(what)) return "mark";
  if (/Auto Attack DMG|Auto Attack damage/i.test(what)) return "auto";
  if (/Ultimate DMG/.test(what)) return "ult";
  if (/Skill DMG/.test(what)) return "skill";
  if (/\bATK\b/.test(what)) return "atk";
  if (/DMG|damage/i.test(what)) return "dmg";
  return null;
}

/** Share of time a sentence's condition holds */
function uptime(s: string, P: DpsP, single: boolean, team: { e: string; m: string[] }) {
  const sq = s.match(/squads? up with (\w+) Trekkers only/);
  if (sq) return team.m.every((n) => POTS[n]?.e === sq[1]) ? 1 : 0;
  const hp = s.match(/(less|more|lower|higher) than ([\d.]+)% HP/);
  if (hp) return /less|lower/.test(hp[1]) ? +hp[2] / 100 : 1 - +hp[2] / 100;
  if (/elite or higher|boss/i.test(s)) return single ? 1 : 0.5;
  if (/kills? a target|defeat/i.test(s)) return single ? 0.2 : P.up;
  if (/^(When|After|While|Every|Each|If|During|Upon|For each)\b/.test(s) || /\bfor [\d.]+ ?s\b/.test(s)) return P.up;
  return 1;
}

function stacks(s: string) {
  const m = s.match(/up to (\d+) (?:stacks|times)|stacking up to (\d+) times|gains (\d+) stacks/);
  const n = m ? +(m[1] || m[2] || m[3]) : 1;
  // stacks that fall off one by one average out at about half
  return /removes 1 stack/.test(s) ? (n + 1) / 2 : n;
}

/** Parse one card at a level into hits and buffs. Anything not matched is not counted. */
export function cardEffect(c: PotCard, lv: number, role: Role, P: DpsP, single: boolean, team: { e: string; m: string[] }): Effect {
  const eff: Effect = { hits: [], buffs: [], notes: [] };
  if (lv <= 0) return eff;
  const whole = cardText(c, lv);
  for (const s of sentences(whole)) {
    // extra hits
    for (const m of s.matchAll(HIT)) {
      const cat = catOf(m[3]) ?? (/\(Ultimate\)/.test(s) ? "ult" : "skill");
      const [x, per] = timing(s, whole, role, cat);
      const mult = sumPct(m[1], m[2]) * x;
      eff.hits.push({ cat, mult, aoe: /AoE|nearby|large area|area/.test(m[3] + s), per });
      eff.notes.push(`+${(mult * 100).toFixed(0)}% ATK ${CAT_LABEL[cat]} × ${typeof per === "number" ? per.toFixed(0) : per}`);
    }
    // buffs: "increases X by N%" (also "X is increased by N%")
    const re = /(?:[Ii]ncreas(?:es|ing|e)|[Bb]oosts?|[Gg]rants?) (.{0,90}?) by ([\d.]+)%|(?:its|their|the) ([\w' ]{0,40}?) (?:is|are) increased by ([\d.]+)%|(?<=by [\d.]+%,? )and (?:her |his |its |their |the |also )?([\w' ]{0,40}?) by ([\d.]+)%/g;
    for (const m of s.matchAll(re)) {
      const what = m[1] ?? m[3] ?? m[5];
      const v = +(m[2] ?? m[4] ?? m[6]);
      if (/reduc/i.test(what)) continue;
      // "X DMG to targets below 70% HP": the target part is a condition, not the stat
      const stat = statOf(what.replace(/ (?:to|against|on) (?:a |the )?targets?\b.*$/, ""));
      if (!stat) continue;
      const pre = s.slice(0, m.index! + 2 + what.length);
      const scope = stat === "vuln" ? "team" : scopeOf(pre);
      const elemOk = !new RegExp(`(${ELEM}) (?:DMG|Trekker)`).test(what) || what.includes(team.e);
      if (!elemOk) continue;
      const total = v * stacks(s) * uptime(s, P, single, team);
      if (!total) continue;
      eff.buffs.push({ stat, v: total, scope });
      eff.notes.push(`+${total.toFixed(1)}% ${stat}${scope !== "self" ? " (" + scope + ")" : ""}`);
    }
  }
  return eff;
}

// ---------- base skills ----------
interface BaseHit {
  cat: Cat;
  n: string;
  mult: number;
  aoe: number;
  per: keyof DpsP;
}
const baseCache: Record<string, BaseHit[]> = {};
function baseHits(ch: string, role: Role): BaseHit[] {
  return (baseCache[ch + role] ??= (SK[ch] || []).flatMap((s): BaseHit[] => {
    const t = s.t === "ultimate" ? "ult" : s.t;
    const per: keyof DpsP | null =
      role === "Main" ? (t === "auto" ? "am" : t === "main" ? "mm" : t === "ult" ? "um" : null) : t === "support" ? "ss" : t === "ult" ? "us" : null;
    if (!per) return [];
    let mult = 0;
    let aoe = 0;
    for (const m of s.d.matchAll(HIT)) {
      if (/Mark/.test(m[3])) continue;
      const v = sumPct(m[1], m[2]);
      mult += v;
      if (/AoE/.test(m[3])) aoe += v;
    }
    return mult ? [{ cat: t === "auto" ? "auto" : t === "ult" ? "ult" : "skill", n: s.n, mult, aoe, per }] : [];
  }));
}

// ---------- build state ----------
/** One member's build: branch 0/1 and level per card key "b:i" (b = 0,1 branch, 2 generic) */
export interface MemberBuild {
  n: string;
  role: Role;
  b: 0 | 1;
  lv: Record<string, number>;
  ult: boolean;
}
export interface CardRef {
  key: string;
  c: PotCard;
  g: 0 | 1 | 2;
}
/** Cards a member can take with branch b: that branch's cards plus the generic ones */
export function cardsFor(n: string, role: Role, b: 0 | 1): CardRef[] {
  const ch = POTS[n];
  if (!ch) return [];
  const br = ch[role];
  return ([b, 2] as const).flatMap((g) => br[g].c.map((c, i) => ({ key: `${g}:${i}`, c, g })));
}

export interface MemberResult {
  n: string;
  role: Role;
  total: number;
  byCat: Record<Cat, number>;
  /** effect of each card key at its level, for tooltips */
  eff: Record<string, Effect>;
  /** card keys that were picked but changed nothing in this model */
  none: string[];
  base: { n: string; cat: Cat; val: number }[];
}
export interface TeamResult {
  M: MemberResult[];
  total: number;
}

export function teamDps(builds: MemberBuild[], single: boolean, P: DpsP = DPS_DEF): TeamResult {
  const m = builds.map((x) => x.n);
  const team = { e: POTS[m[0]]?.e ?? "", m };
  // 1. parse all picked cards
  const effs = builds.map((b) => {
    const E: Record<string, Effect> = {};
    for (const r of cardsFor(b.n, b.role, b.b)) {
      const lv = b.lv[r.key] ?? 0;
      if (lv > 0) E[r.key] = cardEffect(r.c, r.c.k === 1 ? 1 : lv, b.role, P, single, team);
    }
    return E;
  });
  // 2. collect buffs per member
  const stat = builds.map(() => ({ atk: 0, dmg: 0, auto: 0, skill: 0, ult: 0, mark: 0, cr: P.cr, cd: P.cd, vuln: 0 }) as Record<Stat, number>);
  effs.forEach((E, j) =>
    Object.values(E).forEach((e) =>
      e.buffs.forEach((bf) => {
        const to = bf.scope === "self" ? [j] : bf.scope === "main" ? [0] : builds.map((_, k) => k);
        to.forEach((k) => (stat[k][bf.stat] += bf.v));
      }),
    ),
  );
  // vulnerability is on the target, so everyone gets it
  const vuln = stat.reduce((a, s) => a + s.vuln, 0);
  // 3. damage
  const M = builds.map((b, j): MemberResult => {
    const S = stat[j];
    const uses = (per: keyof DpsP | number) => {
      if (typeof per === "number") return per;
      if (!b.ult && (per === "um" || per === "us")) return 0;
      if (b.role === "Support" && (per === "am" || per === "mm")) return 0;
      if (b.role === "Main" && (per === "ss" || per === "us")) return per === "us" ? P.um : 0;
      return P[per];
    };
    const crit = 1 + (Math.min(100, S.cr) / 100) * (S.cd / 100);
    const k = (cat: Cat) => (1 + S.atk / 100) * (1 + (S.dmg + S[cat]) / 100) * (1 + vuln / 100) * crit;
    const byCat: Record<Cat, number> = { auto: 0, skill: 0, ult: 0, mark: 0 };
    const base = baseHits(b.n, b.role).map((h) => {
      const per = single ? h.mult : h.mult + h.aoe * (P.n - 1);
      const val = per * uses(h.per) * k(h.cat);
      byCat[h.cat] += val;
      return { n: h.n, cat: h.cat, val };
    });
    const none: string[] = [];
    for (const [key, e] of Object.entries(effs[j])) {
      if (!e.hits.length && !e.buffs.length) none.push(key);
      for (const h of e.hits) byCat[h.cat] += h.mult * (single || !h.aoe ? 1 : P.n) * uses(h.per) * k(h.cat);
    }
    return { n: b.n, role: b.role, total: CATS.reduce((a, c) => a + byCat[c], 0), byCat, eff: effs[j], none, base };
  });
  return { M, total: M.reduce((a, x) => a + x.total, 0) };
}

// ---------- optimizer ----------
/** Level advice from the app's rule: dmg lost if the card is dropped. >=5% -> 6, 1.5-5% -> 1+ (3), else 1 */
export const LV_RULE = { hi: 5, mid: 1.5 };
export type Advice = "6" | "1+" | "1" | "core" | "none";

export function fullBuild(n: string, role: Role, b: 0 | 1, ult = true): MemberBuild {
  const lv: Record<string, number> = {};
  cardsFor(n, role, b).forEach((r) => (lv[r.key] = r.c.k === 1 ? 1 : 6));
  return { n, role, b, lv, ult };
}

export interface BestResult {
  builds: MemberBuild[];
  advice: Record<string, Advice>[];
  /** % of team damage lost without each card */
  loss: Record<string, number>[];
  res: TeamResult;
}

/** Try every branch combination (2^3), keep the strongest, then set card levels by the loss rule */
export function bestBuild(m: string[], single: boolean, P: DpsP = DPS_DEF, ult: boolean[] = [true, true, true]): BestResult {
  const roles: Role[] = m.map((_, j) => (j ? "Support" : "Main"));
  let best: MemberBuild[] = [];
  let top = -1;
  for (let mask = 0; mask < 1 << m.length; mask++) {
    const B = m.map((n, j) => fullBuild(n, roles[j], ((mask >> j) & 1) as 0 | 1, ult[j]));
    const t = teamDps(B, single, P).total;
    if (t > top) [top, best] = [t, B];
  }
  const loss = best.map(() => ({}) as Record<string, number>);
  const advice = best.map(() => ({}) as Record<string, Advice>);
  best.forEach((b, j) => {
    for (const r of cardsFor(b.n, b.role, b.b)) {
      if (r.c.k === 1) {
        advice[j][r.key] = "core";
        continue;
      }
      const off = best.map((x, k) => (k === j ? { ...x, lv: { ...x.lv, [r.key]: 0 } } : x));
      const l = top > 0 ? ((top - teamDps(off, single, P).total) / top) * 100 : 0;
      loss[j][r.key] = l;
      advice[j][r.key] = l >= LV_RULE.hi ? "6" : l >= LV_RULE.mid ? "1+" : l > 0.01 ? "1" : "none";
    }
  });
  const builds = best.map((b, j) => ({
    ...b,
    lv: Object.fromEntries(Object.keys(b.lv).map((k) => [k, advice[j][k] === "core" ? 1 : advice[j][k] === "6" ? 6 : advice[j][k] === "1+" ? 3 : 1])),
  }));
  return { builds, advice, loss, res: teamDps(builds, single, P) };
}
