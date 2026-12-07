// Evaluates the data constants of artifact-original.html (verbatim) and writes typed TS modules.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { trekker } from "./trekker.mjs";
const [,, htmlPath, dataDir, outDir] = process.argv;
const lines = fs.readFileSync(htmlPath, "utf8").replace(/\r/g, "").split("\n");
const idx = (re, from = 0) => { for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i; throw new Error("not found " + re); };
const range = (a, b) => lines.slice(a, b + 1).join("\n");
const s1 = idx(/^const ELS=/), e1 = idx(/^const EMB=/);
const s2 = idx(/^const INFO=/), e2 = idx(/^const CURNOTE=/);
const s3 = idx(/^const CP=\{/), e3 = idx(/^const CPG=/);
const s4 = idx(/^const SKRAW=/), e4 = idx(/^const ROLEN=/);
const s5 = idx(/^const CLRAW=/), e5 = idx(/^const KN=/);
const names = "ELS ELTH CH NOTE WIKIRAW WIKI POT BOARD TEAMS ALT PGRAW ODD DISCS EMB INFO DSRC SRCN SRCS DISCALL BUILDS TAGN BOSSBB BOSSFE CATA EVID MODEN MODENOTE CUR CURNOTE CP CPG SKRAW SK SKT ROLEN CLRAW CLS KN".split(" ");
const code = [range(s1, e1), range(s2, e2), range(s3, e3), range(s4, e4), range(s5, e5)].join("\n") + `\n;globalThis.__out={${names.join(",")}};`;
const ctx = {}; vm.createContext(ctx); vm.runInContext(code, ctx);
const D = JSON.parse(JSON.stringify(ctx.__out));
// cross-check against the verified source files in data/
const rd = f => fs.readFileSync(path.join(dataDir, f), "utf8").replace(/\r/g, "").trim();
const checks = {
  "wikipot.txt": [D.WIKIRAW.trim(), rd("wikipot.txt")],
  "skills1+2.txt": [D.SKRAW.trim(), (rd("skills1.txt") + "\n" + rd("skills2.txt")).trim()],
  "cl.txt": [D.CLRAW.trim(), rd("cl.txt")],
};
for (const [k, [a, b]] of Object.entries(checks)) console.log(k, a === b ? "MATCH" : `DIFF (artifact ${a.split("\n").length} lines, file ${b.split("\n").length} lines)`);
console.log("counts: CH", D.CH.length, "TEAMS", D.TEAMS.length, "BUILDS", D.BUILDS.length, "DISCALL", D.DISCALL.length, "WIKI", Object.keys(D.WIKI).length, "SK lines", D.SKRAW.split("\n").length, "WIKIRAW lines", D.WIKIRAW.split("\n").length);
fs.mkdirSync(outDir, { recursive: true });
const J = v => JSON.stringify(v, null, 1);
const head = "// Generated from artifact-original.html by tools/extract.mjs. Do not edit numbers or text by hand.\n";
const files = {
  "characters.ts": `import type { Element, Character } from "./types";\n` +
    `export const ELS: Element[] = ${J(D.ELS)};\nexport const ELTH: Record<Element, string> = ${J(D.ELTH)};\n` +
    `export const CH: Character[] = ${J(D.CH)};\nexport const NOTE: Record<string, string> = ${J(D.NOTE)};\n` +
    `export const PGRAW: Record<string, string[]> = ${J(D.PGRAW)};\nexport const ODD: Record<string, string> = ${J(D.ODD)};\n`,
  "teams.ts": `import type { Team, Potentials, BoardRow } from "./types";\n` +
    `export const TEAMS: Team[] = ${J(D.TEAMS)};\nexport const ALT: Record<string, Record<number, string[]>> = ${J(D.ALT)};\n` +
    `export const POT: Record<string, Potentials[]> = ${J(D.POT)};\nexport const BOARD: Record<string, BoardRow[]> = ${J(D.BOARD)};\n`,
  "wiki.ts": `import type { WikiChar } from "./types";\n/** All Potentials per Trekker (Stella Sora Wiki, Miraheze). Same lines as data/wikipot.txt. type 1 = core (pink), 2 = purple, 3 = orange */\nexport const WIKI: Record<string, WikiChar> = ${J(D.WIKI)};\n`,
  "skills.ts": `import type { Skill } from "./types";\n/** Skills in English as on the Stella Sora Wiki. Same lines as data/skills1.txt + skills2.txt */\nexport const SK: Record<string, Skill[]> = ${J(D.SK)};\nexport const SKT: Record<string, string> = ${J(D.SKT)};\nexport const ROLEN: Record<string, string> = ${J(D.ROLEN)};\n` +
    `/** Card type per potential, read from each card's description on the wiki (data/cl.txt). d = own DMG, t = team buff, u = other */\nexport const CLS: Record<string, string> = ${J(D.CLS)};\nexport const KN: Record<string, string> = ${J(D.KN)};\n`,
  "builds.ts": `import type { Build } from "./types";\nexport const INFO = ${J(D.INFO)};\nexport const BUILDS: Build[] = ${J(D.BUILDS)};\nexport const TAGN: Record<string, string> = ${J(D.TAGN)};\n`,
  "discs.ts": `import type { DiscInfo, DiscSource, EmblemLevel } from "./types";\n` +
    `export const DSRC: Record<string, DiscSource> = ${J(D.DSRC)};\nexport const SRCN: Record<DiscSource, string> = ${J(D.SRCN)};\nexport const SRCS: Record<DiscSource, string> = ${J(D.SRCS)};\n` +
    `export const DISCALL: DiscInfo[] = ${J(D.DISCALL)};\n/** Maygi image: name, source, gain at C1, gain at C6 */\nexport const DISCS: [string, string, number, number][] = ${J(D.DISCS)};\nexport const EMB: EmblemLevel[] = ${J(D.EMB)};\n`,
  "boss.ts": `import type { Boss, BossMode, Evidence } from "./types";\n` +
    `export const BOSSBB: Boss[] = ${J(D.BOSSBB)};\nexport const BOSSFE: Boss[] = ${J(D.BOSSFE)};\nexport const CATA: Boss[] = ${J(D.CATA)};\n` +
    `export const EVID: Record<BossMode, Evidence[]> = ${J(D.EVID)};\nexport const MODEN: Record<BossMode, string> = ${J(D.MODEN)};\nexport const MODENOTE: Record<BossMode, string> = ${J(D.MODENOTE)};\n` +
    `export const CUR: Record<BossMode, string> = ${J(D.CUR)};\nexport const CURNOTE: Partial<Record<BossMode, string>> = ${J(D.CURNOTE)};\n`,
  "calcParams.ts": `/** Calculator assumptions: [key, Thai label, default]. Defaults are ASSUMPTIONS the viewer can edit. */\nexport type Param = [string, string, number];\nexport const CP: Record<string, Record<"Main" | "Support", Param[]>> = ${J(D.CP)};\nexport const CPG: Param[] = ${J(D.CPG)};\n`,
};
for (const [f, src] of Object.entries(files)) fs.writeFileSync(path.join(outDir, f), head + trekker(src));
console.log("sample BOSSBB[0]", JSON.stringify(D.BOSSBB[0]), "CATA[0]", JSON.stringify(D.CATA[0]), "DISCALL[12]", JSON.stringify(D.DISCALL[12]));
console.log("TEAM[0]", JSON.stringify(D.TEAMS[0]), "BUILD keys", Object.keys(D.BUILDS[0]), "member keys", Object.keys(D.BUILDS[0].team[0]));
console.log("extra build keys", [...new Set(D.BUILDS.flatMap(b => Object.keys(b)))]);
console.log("EMB row sample", JSON.stringify(D.EMB[1].rows.slice(0,3)));
