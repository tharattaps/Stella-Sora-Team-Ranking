// Ignis team damage ranking posted by ZiLenTz on X (7 Dec 2026), typed from the post's table image.
// Numbers, labels and ratings are as published. Slots: Main, Support 1, Support 2 as [Trekker, label shown, role shown].
export const ZL = {
  url: "https://x.com/ZiLenTz_X/status/2129930429717451109",
  date: "2026-12-07",
  by: "ZiLenTz (@ZiLenTz_X)",
};

export interface ZlRow {
  team: string;
  pct: number;
  raw: number;
  m: [string, string, string][];
  auto: "Manual" | "Decent";
}

export const ZL_ROWS: ZlRow[] = [
  { team: "Chaton Skill | Kaede | S. Laru - Snapshot", pct: 100, raw: 15921625402, m: [["Chaton", "Chaton", "DPS"], ["Kaede", "Kaede", "Sub-DPS"], ["Snowish Laru", "S. Laru", "Support"]], auto: "Manual" },
  { team: "Chaton Skill | Kaede - Snapshot", pct: 95.31, raw: 15175192270, m: [["Chaton", "Chaton", "DPS"], ["Kaede", "Kaede", "Sub-DPS"], ["Flora", "T5 Flora", "Support"]], auto: "Decent" },
  { team: "Kaede Skill DPS | Chixia | S. Laru", pct: 93.41, raw: 14872583996, m: [["Chixia", "T1+ Chixia", "Support"], ["Kaede", "Kaede", "DPS"], ["Snowish Laru", "S. Laru", "Sub-DPS"]], auto: "Manual" },
  { team: "Kaede Skill DPS | Flora | S. Laru", pct: 91.29, raw: 14535106379, m: [["Flora", "T5 Flora", "Support"], ["Kaede", "Kaede", "DPS"], ["Snowish Laru", "S. Laru", "Sub-DPS"]], auto: "Decent" },
  { team: "Chaton Skill | S. Laru - Snapshot", pct: 81.89, raw: 13037757229, m: [["Chaton", "Chaton", "DPS"], ["Snowish Laru", "S. Laru", "Support"], ["Flora", "T5 Flora", "Support"]], auto: "Manual" },
  { team: "Fuyuka Ultimate | S. Laru - Crit Fishing", pct: 72.53, raw: 11547280495, m: [["Fuyuka", "Fuyuka", "DPS"], ["Snowish Laru", "S. Laru", "Support"], ["Flora", "T5 Flora", "Support"]], auto: "Manual" },
  { team: "Kaede Skill DPS | Flora | Kasimira", pct: 66.19, raw: 10538298545, m: [["Flora", "T5 Flora", "Support"], ["Kaede", "Kaede", "DPS"], ["Kasimira", "T* Kasimira", "Support"]], auto: "Decent" },
  { team: "Fuyuka Ultimate | Willow - Crit Fishing", pct: 62.17, raw: 9899152983, m: [["Fuyuka", "Fuyuka", "DPS"], ["Suntide Willow", "S. Willow", "Support"], ["Flora", "T5 Flora", "Support"]], auto: "Manual" },
  { team: "Fuyuka Ultimate | Chixia - Crit Fishing", pct: 60.17, raw: 9579986453, m: [["Fuyuka", "Fuyuka", "DPS"], ["Chixia", "T3 Chixia", "Support"], ["Flora", "T5 Flora", "Support"]], auto: "Manual" },
  { team: "Fuyuka Ultimate | Tilia - Crit Fishing", pct: 55.11, raw: 8773869732, m: [["Fuyuka", "Fuyuka", "DPS"], ["Tilia", "T5 Tilia", "Support"], ["Flora", "T5 Flora", "Support"]], auto: "Manual" },
];
