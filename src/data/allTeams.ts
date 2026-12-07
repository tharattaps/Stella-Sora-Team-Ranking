// Source teams: the original list, then community teams from gachawiki (newest first).
// The same trio from several posts becomes one team that lists every post.
import { TEAMS as BASE } from "./teams";
import { GW, GW_BUILDS, GW_COMMUNITY, type GwTeam } from "./gachawiki";
import { CH } from "./characters";
import type { Element, Team } from "./types";

const EL: Record<string, Element> = Object.fromEntries(CH.map((c) => [c.n, c.e]));
export const gwMembers = (c: GwTeam) => c.m.map((x) => (typeof x === "number" ? GW_BUILDS[x].n : x));

const groups = new Map<string, GwTeam[]>();
for (const c of GW_COMMUNITY) {
  const m = gwMembers(c);
  if (m.length < 3) continue;
  const k = m.join("/");
  groups.set(k, [...(groups.get(k) || []), c]);
}

export const GW_TEAMS: Team[] = [...groups.values()]
  .map((cs) => cs.sort((a, b) => b.d.localeCompare(a.d)))
  .sort((a, b) => b[0].d.localeCompare(a[0].d))
  .map((cs) => {
    const m = gwMembers(cs[0]);
    return {
      e: EL[m[0]],
      m,
      s: "gachawiki · " + [...new Set(cs.map((c) => c.lang + " " + c.d))].join(", "),
      note: "",
      links: cs.map((c): [string, string] => [c.lang + " " + c.d + " · " + c.title + (c.flow ? " (" + c.flow + ")" : "") + " · " + c.src, GW.url + c.u]),
    };
  });

const has = (m: string[]) => BASE.some((t) => t.m.join("/") === m.join("/"));
export const TEAMS: Team[] = [...BASE, ...GW_TEAMS.filter((t) => !has(t.m))];
