// Rules ported one to one from the original artifact script. Text and thresholds are unchanged.
import { CH, ELS } from "../data/characters";
import { TEAMS, ALT, POT, BOARD } from "../data/teams";
import { WIKI } from "../data/wiki";
import { CLS } from "../data/skills";
import { BUILDS } from "../data/builds";
import { DISCALL, DSRC } from "../data/discs";
import { BOSSBB, BOSSFE, CATA, CUR } from "../data/boss";
import { CP, CPG } from "../data/calcParams";
import type { BuildRole, Character, DiscRef, Element, Team } from "../data/types";
import { CALC, defP, runCalc, sysGuide, type CalcParams, type Guide } from "./calcModel";
import { st, save } from "./store";

export const CHM: Record<string, Character> = Object.fromEntries(CH.map((c) => [c.n, c]));

export const tierTxt = (c: Character) =>
  c.pg ? c.pg + " (Pocket Gamer)" : c.kd.length ? c.kd.join(", ") + " (Kaiden.gg)" : "ไม่มีใน Pocket Gamer";
export const tierRank = (c: Character): number =>
  c.pg ? ({ S: 1, "S/A": 1.5, A: 2, B: 3 } as Record<string, number>)[c.pg] : c.kd.length ? 4 : 5;
export const roleRank = (c: Character) => ({ Support: 0, Versatile: 1, Vanguard: 2 })[c.role];
export const ini = (n: string) =>
  n.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export const own = (n: string) => st.owned.includes(n);
export const onlyOwn = () => st.owned.length > 0 && st.onlyOwn !== false;
export const elOk = (e: string) => st.el === "all" || st.el === e;
export const qOk = (names: string[]) => {
  const q = st.q.trim().toLowerCase();
  return !q || names.some((n) => n.toLowerCase().includes(q));
};
export const ownFirst = (a: Character, b: Character) => (own(b.n) ? 1 : 0) - (own(a.n) ? 1 : 0);
export const isSingle = () => (st.gm || "boss") === "boss";
export const elIdx = (e: string) => ELS.indexOf(e as Element);

/* ---------- teams ---------- */

export function fillTeam(t: Team) {
  const m = [...t.m];
  const tag = ["", "", ""];
  const alt = ALT[t.m.join("/")] || {};
  for (let i = 1; i < 3; i++)
    if (!own(m[i])) {
      const a = (alt[i] || []).find((x) => own(x) && !m.includes(x));
      if (a) {
        tag[i] = "ตัวสำรองตามแหล่ง (แทน " + m[i] + ")";
        m[i] = a;
      }
    }
  return { m, tag, miss: m.filter((n) => !own(n)) };
}

export const best = (e: string, excl: string[]) =>
  CH.filter((c) => c.e === e && own(c.n) && !excl.includes(c.n)).sort(
    (a, b) => tierRank(a) - tierRank(b) || roleRank(a) - roleRank(b) || b.r - a.r,
  );

export function sysTeams(e: string, oo: boolean): string[][] {
  const pool = CH.filter((c) => c.e === e && (!oo || own(c.n)));
  const res: string[][] = [];
  const seen = new Set<string>();
  let mains = pool.filter((c) => c.role !== "Support");
  if (!mains.length) mains = pool;
  mains
    .sort((a, b) => ownFirst(a, b) || tierRank(a) - tierRank(b) || b.r - a.r)
    .forEach((c) => {
      const sup = pool
        .filter((x) => x.n !== c.n)
        .sort((a, b) => ownFirst(a, b) || roleRank(a) - roleRank(b) || tierRank(a) - tierRank(b) || b.r - a.r)
        .slice(0, 2);
      if (sup.length < 2) return;
      const m = [c.n, ...sup.map((x) => x.n)];
      const key = c.n + "|" + [...m].sort().join();
      if (
        seen.has(key) ||
        TEAMS.some((t) => {
          const f = fillTeam(t).m;
          return [t.m, f].some((x) => x[0] === c.n && [...x].sort().join() === [...m].sort().join());
        })
      )
        return;
      seen.add(key);
      res.push(m);
    });
  return res;
}

/** Match a picked trio against source teams */
export function matchTeam(m: string[]) {
  const ex = TEAMS.find((t) => t.m.join("/") === m.join("/"));
  const sm = !ex ? TEAMS.find((t) => [...t.m].sort().join() === [...m].sort().join()) : undefined;
  return { ex, sm };
}

/* ---------- potentials ---------- */

export function potType(n: string, p: string) {
  const w = WIKI[n];
  if (!w) return 0;
  const k = p.replace(/\s*\+3$/, "").replace(/\s*(Lv\.)?\s*\d+$/, "").trim();
  for (const b of [...w.Main, ...w.Support]) for (const [x, t] of b.p) if (x === k) return t;
  return 0;
}

/** Potentials of a character that are named anywhere in the guides of this page */
export function recSet(c: string) {
  const txt: string[] = [];
  (POT[c] || []).forEach((x) => txt.push(...x.p));
  BUILDS.forEach((b) =>
    b.team.forEach((m) => {
      if (m.n === c) m.em.forEach((e) => txt.push(...e.split(",")));
    }),
  );
  Object.values(BOARD).forEach((rows) =>
    rows.forEach((r) => {
      if (r.c === c) txt.push(...r.core, ...r.cards.map((x) => x.n));
    }),
  );
  const toks = new Set<string>();
  txt.forEach((t) =>
    t.split(/\s*\/\s*|\s*;\s*/).forEach((x) => {
      x = x
        .replace(/^\(เสริม\)\s*/, "")
        .replace(/\s*\+3$/, "")
        .replace(/\s*(Lv\.)?\s*\d+$/, "")
        .replace(/^คู่ |^สาย /, "")
        .trim();
      if (x) toks.add(x);
    }),
  );
  const set = new Set<string>();
  const w = WIKI[c];
  if (!w) return set;
  [...w.Main, ...w.Support].forEach((b) =>
    b.p.forEach(([n]) => {
      if (toks.has(n)) set.add(n);
    }),
  );
  return set;
}

export interface TypedCard {
  n: string;
  t: number;
  /** d = adds own DMG, t = buffs the team, u = other */
  k: string;
}

export function cardsByBuild(c: string, role: BuildRole): TypedCard[][] {
  const s = CLS[c] || "";
  let o = role === "Support" ? WIKI[c].Main.reduce((a, b) => a + b.p.length, 0) : 0;
  return WIKI[c][role].map((b) => b.p.map(([n, t]) => ({ n, t, k: s[o++] || "d" })));
}

/* ---------- system build pick ---------- */

const SGL = /single|elite|large (?:enemies|targets)|concentrat/i;
const AOE = /aoe|multiple|groups|hordes|large area|larger area|crowd|clearing/i;
const tgt = (d: string) => (SGL.test(d || "") ? 1 : 0) - (AOE.test(d || "") ? 1 : 0);

export interface Pick {
  i: number;
  how: "calc" | "desc";
  why: string;
  g?: Guide;
}

export const calcParams = (c: string, role: BuildRole): CalcParams =>
  Object.assign(defP(c, role), (st.cP || {})[c + "|" + role] || {});

export function sysPick(c: string, role: BuildRole, single: boolean): Pick {
  if (CALC[c]) {
    const g = sysGuide(c, role, calcParams(c, role), single);
    return { i: g.which - 1, how: "calc", why: "ระบบเลือกจากเครื่องคิดดาเมจ (แท็บไกด์ระบบคิดเอง) บิลด์นี้ได้ดาเมจสูงกว่าในโหมดนี้", g };
  }
  const W = WIKI[c][role];
  const a = tgt(W[0].d);
  const b = tgt(W[1].d);
  if (a === b)
    return { i: 0, how: "desc", why: "คำอธิบายในวิกิไม่ได้บอกว่าบิลด์ไหนเหมาะกับบอสตัวเดียวหรือศัตรูหลายตัว ระบบเลือกบิลด์ 1 ไว้ก่อน ควรลองบิลด์ 2 ด้วย" };
  const i = single ? (a > b ? 0 : 1) : a < b ? 0 : 1;
  return { i, how: "desc", why: "คำอธิบายในวิกิบอกว่าบิลด์นี้เหมาะกับ" + (single ? "เป้าเดียวหรือศัตรูตัวใหญ่" : "ศัตรูหลายตัว") };
}

export interface LvCard extends TypedCard {
  lv: "แกน" | "6" | "1+" | "1";
}
const LVR: Record<string, number> = { แกน: 0, "6": 1, "1+": 2, "1": 3 };

export function sysCards(c: string, role: BuildRole, pick: Pick): LvCard[] {
  const C = cardsByBuild(c, role);
  const L = [...C[pick.i], ...C[2]];
  if (pick.g) {
    const gm: Record<string, { lvl: number }> = {};
    pick.g.cards.forEach((x) => (gm[x.n] = x));
    return L.map((x): LvCard => {
      const g = gm[x.n];
      return { ...x, lv: x.t === 1 ? "แกน" : g && g.lvl === 6 ? "6" : g && g.lvl === 3 ? "1+" : "1" };
    }).sort((a, b) => LVR[a.lv] - LVR[b.lv]);
  }
  return L.map((x): LvCard => ({ ...x, lv: x.t === 1 ? "แกน" : x.k === "u" ? "1" : x.t === 2 ? "6" : "1+" })).sort(
    (a, b) => LVR[a.lv] - LVR[b.lv] || (a.k === "d" ? 0 : 1) - (b.k === "d" ? 0 : 1),
  );
}

export function sysDiscs(e: string): { used: DiscRef[]; more: DiscRef[] } {
  const use: Record<string, { n: string; c: string; k: number }> = {};
  BUILDS.forEach((b) => {
    if (b.e === e)
      b.discs.forEach(([n, cv]) => {
        use[n] = use[n] || { n, c: cv, k: 0 };
        use[n].k++;
      });
  });
  const a = Object.values(use)
    .sort((x, y) => y.k - x.k)
    .map((x): DiscRef => [x.n, x.c]);
  const more = DISCALL.filter(
    (d) => d.e === e && !use[d.n] && (DSRC[d.n] === "cata" || DSRC[d.n] === "event" || DSRC[d.n] === "finale"),
  ).map((d): DiscRef => [d.n, DSRC[d.n] === "finale" ? "C1" : "C6"]);
  return { used: a.slice(0, 6), more: more.slice(0, 6) };
}

export function bossFit(e: Element) {
  const bb = BOSSBB.filter((x) => x.w.includes(e) && !x.r.includes(e));
  const fe = BOSSFE.filter((x) => x.w.includes(e) && !x.r.includes(e));
  const ca = CATA.filter((x) => x.w.includes(e)).length;
  const cur = bb.find((x) => x.ss === CUR.bb);
  return { bb, fe, ca, cur };
}

/* ---------- emblems ---------- */

export function embItems(n: string, role: BuildRole, pick: Pick): string[] {
  const e = CHM[n].e;
  const d = WIKI[n][role][pick.i].d || "";
  const auto = /auto attack/i.test(d);
  const ult = /ultimate/i.test(d);
  const mark = /\bmark/i.test(d);
  const f = auto ? "Auto Attack DMG 30%" : ult ? "Ultimate DMG 30%" : mark ? "Mark DMG 80%" : "Skill DMG 20%";
  const cards = sysCards(n, role, pick)
    .filter((x) => x.lv === "6" && x.k !== "u")
    .sort((a, b) => (role === "Support" ? (a.k === "t" ? 0 : 1) - (b.k === "t" ? 0 : 1) : 0))
    .slice(0, 3)
    .map((x) => x.n + " +3");
  return role === "Main"
    ? [e + " PEN 110", "Crit Rate 15%", f, "ATK% 12%", auto ? "Auto Attack Lv +3" : ult ? "Ultimate Lv +3" : "Main Skill Lv +3", "Support Skill Lv +3", ...cards]
    : ["Charge Eff. (Support) 40%", e + " PEN 110", "Crit Rate 15%", "ATK% 12%", "Support Skill Lv +3", "Ultimate Lv +3", ...cards];
}

export type EmbKind = "self" | "team" | "none";
export function embKind(n: string, it: string): EmbKind {
  if (/^(HP|DEF)\b/i.test(it)) return "none";
  const m = it.match(/^(.*?) \+3$/);
  if (m && !/ Lv$/.test(m[1])) {
    const all = [...cardsByBuild(n, "Main").flat(), ...cardsByBuild(n, "Support").flat()];
    const c = all.find((x) => x.n === m[1]);
    return c ? (c.k === "t" ? "team" : c.k === "u" ? "none" : "self") : "self";
  }
  return "self";
}

/** Split affix sets into the Lv 70 / 80 / 90 boxes (Maygi guide pattern) */
export function embSplit(items: string[]) {
  const L: string[] = [];
  items.forEach((x) =>
    String(x)
      .split(/\s*,\s*/)
      .forEach((y) => {
        y = y.replace(/^\(เสริม\)\s*/, "").replace(/\s*×\d+$/, "").replace(/\s*\(เฉพาะ.*\)$/, "").trim();
        if (y && !L.includes(y)) L.push(y);
      }),
  );
  const sk = L.filter((x) => / Lv \+3$/.test(x));
  const cd = L.filter((x) => / \+3$/.test(x) && !/ Lv \+3$/.test(x));
  const stt = L.filter((x) => !/ \+3$/.test(x));
  return { sk, cd, stt };
}

/* ---------- characters worth pulling ---------- */

export function pullList() {
  const TS: Record<string, number> = { S: 3, "S/A": 2.5, A: 2, B: 1 };
  const keep = st.owned;
  const R = CH.filter((c) => !own(c.n))
    .map((c) => {
      const done: string[] = [];
      TEAMS.forEach((t) => {
        const before = fillTeam(t).miss.length;
        if (!before) return;
        st.owned = [...keep, c.n];
        const f = fillTeam(t);
        st.owned = keep;
        if (!f.miss.length) done.push(f.m.join(" / "));
      });
      const same = keep.filter((x) => CHM[x].e === c.e).length;
      const tier = TS[c.pg] || (c.kd.length ? 1 : 0);
      return { c, done, same, score: done.length * 3 + tier + Math.min(same, 2) * 0.5 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || tierRank(a.c) - tierRank(b.c));
  return R.slice(0, 8);
}

/* ---------- calculator state ---------- */

export const CCH = ["Kaede", "Leafia", "Karin"];

export function cState() {
  if (!st.cc || !CCH.includes(st.cc)) st.cc = "Kaede";
  if (!st.cr || !["Main", "Support"].includes(st.cr)) st.cr = "Main";
  if (!st.cm || !["boss", "multi"].includes(st.cm)) st.cm = "boss";
  st.cP = st.cP || {};
  st.cL = st.cL || {};
  const k = st.cc + "|" + st.cr;
  const P = Object.assign(defP(st.cc, st.cr), st.cP[k] || {});
  if (!st.cL[k]) {
    const g = sysGuide(st.cc, st.cr, P, st.cm === "boss");
    const L: Record<string, number> = {};
    g.cards.forEach((c) => (L[c.n] = c.lvl));
    st.cL[k] = L;
    save();
  }
  return { P, L: st.cL[k], k, cc: st.cc, cr: st.cr, single: st.cm === "boss" };
}

export const fmt = (x: number) => (x >= 100 ? Math.round(x).toLocaleString("en-US") : x.toFixed(1));

/* ---------- spreadsheet ---------- */

export type Cell = string | number;
const SHN: Record<number, string> = { 1: "แกน (ชมพู)", 2: "ม่วง", 3: "ส้ม" };

export const SHEETS = {
  sum: { t: "สรุปบิลด์ที่ระบบเลือก", h: ["ตัวละคร", "บทบาท", "โหมด", "บิลด์ 1", "ดาเมจบิลด์ 1", "บิลด์ 2", "ดาเมจบิลด์ 2", "บิลด์ที่ระบบเลือก", "ห่างกัน (%)", "วิธีคิด", "มีแล้ว"] },
  cards: { t: "การ์ดและเลเวลที่ระบบแนะนำ", h: ["ตัวละคร", "บทบาท", "โหมด", "บิลด์", "การ์ด", "สี", "ดาเมจหายไปถ้าไม่เอา (%)", "เลเวลแนะนำ", "ประเภทการ์ด", "วิธีคิด", "มีแล้ว"] },
  par: { t: "ค่าสมมติที่ใช้คำนวณ", h: ["ตัวละคร", "บทบาท", "ค่าสมมติ", "ค่าที่ใช้"] },
} as const;
export type SheetKey = keyof typeof SHEETS;

export function sheetData(): Record<SheetKey, Cell[][]> {
  const sum: Cell[][] = [];
  const cards: Cell[][] = [];
  const par: Cell[][] = [];
  const cP = st.cP || {};
  const KT: Record<string, string> = { d: "เพิ่มดาเมจตัวเอง", t: "บัฟทีม", u: "ไม่เพิ่มดาเมจ" };
  const yn = (n: string) => (own(n) ? "มี" : "");
  for (const ch of CCH)
    for (const role of ["Main", "Support"] as BuildRole[]) {
      const P = Object.assign(defP(ch, role), cP[ch + "|" + role] || {});
      for (const single of [true, false]) {
        const g = sysGuide(ch, role, P, single);
        const W = WIKI[ch][role];
        const mode = single ? "บอสตัวเดียว" : "ศัตรูหลายตัว";
        const rl = role === "Main" ? "ตัวหลัก" : "ซัพ";
        sum.push([ch, rl, mode, W[0].b, Math.round(g.t1), W[1].b, Math.round(g.t2), g.bname, +((Math.abs(g.t1 - g.t2) / Math.max(g.t1, g.t2)) * 100).toFixed(1), "คำนวณดาเมจ", yn(ch)]);
        const kc: Record<string, string> = {};
        cardsByBuild(ch, role).flat().forEach((x) => (kc[x.n] = x.k));
        g.cards.forEach((c) =>
          cards.push([ch, rl, mode, g.bname, c.n, SHN[c.t], +c.g.toFixed(1), c.t === 1 ? "1 (แกน)" : c.lvl === 6 ? "6" : c.lvl === 3 ? "1+" : c.lvl === 1 ? "1" : "ไม่ช่วยดาเมจตัวเอง", KT[kc[c.n]] || "", "คำนวณดาเมจ", yn(ch)]),
        );
      }
      CP[ch][role].forEach(([k, l]) => par.push([ch, role === "Main" ? "ตัวหลัก" : "ซัพ", l, P[k]]));
    }
  for (const c of CH) {
    if (CCH.includes(c.n)) continue;
    for (const role of ["Main", "Support"] as BuildRole[])
      for (const single of [true, false]) {
        const p = sysPick(c.n, role, single);
        const W = WIKI[c.n][role];
        const mode = single ? "บอสตัวเดียว" : "ศัตรูหลายตัว";
        const rl = role === "Main" ? "ตัวหลัก" : "ซัพ";
        sum.push([c.n, rl, mode, W[0].b, "-", W[1].b, "-", W[p.i].b, "-", "อ่านคำอธิบาย", yn(c.n)]);
        sysCards(c.n, role, p).forEach((x) => cards.push([c.n, rl, mode, W[p.i].b, x.n, SHN[x.t], "-", x.lv === "แกน" ? "1 (แกน)" : x.lv, KT[x.k], "อ่านคำอธิบาย", yn(c.n)]));
      }
  }
  const of = (a: Cell[], b: Cell[]) => (own(String(b[0])) ? 1 : 0) - (own(String(a[0])) ? 1 : 0);
  sum.sort(of);
  cards.sort(of);
  if (onlyOwn()) {
    const ok = (r: Cell[]) => own(String(r[0])) || r[0] === "ทุกตัว";
    return { sum: sum.filter(ok), cards: cards.filter(ok), par: par.filter(ok) };
  }
  const P0 = Object.assign(defP("Kaede", "Main"), cP["Kaede|Main"] || {});
  CPG.forEach(([k, l]) => par.push(["ทุกตัว", "ทุกบทบาท", l, P0[k]]));
  return { sum, cards, par };
}

export { CALC, runCalc, sysGuide, defP };
