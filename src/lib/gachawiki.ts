import { GW, GW_BUILDS, GW_COMMUNITY, GW_IMG, GW_PRESETS, type GwBuild, type GwTeam } from "@/data/gachawiki";
import { gwMembers } from "@/data/allTeams";
import type { BuildRole } from "@/data/types";

export const gwImg = (n: string) => (GW_IMG[n] ? GW.img + GW_IMG[n] : "");

export interface GwUse {
  b: GwBuild;
  /** first slot of the team = Main */
  role: BuildRole;
  team: string[];
  c?: GwTeam;
}

const byName = (n: string, list: { ids: (number | string)[]; c?: GwTeam }[]) => {
  const seen = new Set<string>();
  const out: GwUse[] = [];
  for (const { ids, c } of list)
    ids.forEach((id, j) => {
      if (typeof id !== "number" || GW_BUILDS[id].n !== n) return;
      const b = GW_BUILDS[id];
      const key = j + JSON.stringify(b);
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ b, role: j ? "Support" : "Main", team: ids.map((x) => (typeof x === "number" ? GW_BUILDS[x].n : x)), c });
    });
  return out;
};

/** In-game System Preset builds that use this Trekker (from every preset page) */
export const presetBuilds = (n: string) => byName(n, GW_PRESETS.flatMap((p) => p.t.map((ids) => ({ ids }))));

/** Community builds that list this Trekker's potentials, newest first */
export const communityBuilds = (n: string) =>
  byName(
    n,
    [...GW_COMMUNITY].sort((a, b) => b.d.localeCompare(a.d)).map((c) => ({ ids: c.m, c })),
  );

export { GW, gwMembers };
