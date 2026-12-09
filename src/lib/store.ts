import { useSyncExternalStore } from "react";
import { CH } from "../data/characters";
import type { BuildRole } from "../data/types";
import type { CalcLevels, CalcParams } from "./calcModel";
import type { MemberBuild } from "./dps";

export type View = "teams" | "chars" | "tier" | "mine" | "boss" | "build" | "disc" | "calc" | "sheet" | "dps";
export type Theme = "system" | "light" | "dark";

/** Everything the page remembers. Same shape and storage key as the original artifact, so saved picks carry over. */
export interface State {
  el: string;
  view: View;
  q: string;
  grade: string;
  /** Disc level shown in the Shia gear chart (1 or 6) */
  lvl: number;
  owned: string[];
  onlyOwn?: boolean;
  mode: "auto" | "main" | "custom";
  main: string;
  custom: string[];
  /** team picker / team builder slots */
  tb: string[];
  edit?: boolean;
  /** build tab sub view */
  bv?: "sys" | "tb" | "com";
  /** game mode: single boss or many enemies */
  gm?: "boss" | "multi";
  bm?: "bb" | "fe" | "cata";
  df?: string;
  cc?: string;
  cr?: BuildRole;
  cm?: "boss" | "multi";
  cP?: Record<string, CalcParams>;
  cL?: Record<string, CalcLevels>;
  /** team damage estimate assumptions */
  ef?: Record<string, number>;
  sh?: "sum" | "cards" | "par";
  shc?: string;
  sq?: { k: string; i: number; d: number };
  gopen?: string;
  /** DPS build calculator: team, use-ult flags and edited builds (none = the system pick) */
  dps?: { m: string[]; ult?: boolean[]; b?: MemberBuild[] };
  /** Ascension record score and record level the player typed in, per build key */
  rec?: Record<string, { s?: number; l?: number }>;
  theme?: Theme;
  /** interface language; Thai is the source, English is a translation layer */
  lang?: "th" | "en";
}

const KEY = "ss-rank2";
const names = new Set(CH.map((c) => c.n));

function load(): State {
  const st: State = { el: "all", view: "teams", q: "", grade: "ทั้งหมด", lvl: 6, owned: [], mode: "auto", main: "", custom: ["", "", ""], tb: ["", "", ""] };
  try {
    Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}"));
  } catch {
    /* ignore broken storage */
  }
  if (!Array.isArray(st.owned)) st.owned = [];
  st.owned = st.owned.filter((n) => names.has(n));
  if (!Array.isArray(st.custom) || st.custom.length !== 3) st.custom = ["", "", ""];
  if (!Array.isArray(st.tb) || st.tb.length !== 3) st.tb = ["", "", ""];
  st.q = "";
  return st;
}

/** Live state object. Logic in core.ts reads it directly, like the original page did. */
export const st: State = load();

let version = 0;
const subs = new Set<() => void>();
const emit = () => {
  version++;
  subs.forEach((f) => f());
};

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* storage full or blocked */
  }
}

/** Change state, persist it and re-render. */
export function update(fn: (s: State) => void) {
  fn(st);
  save();
  emit();
}

export function useStore(): State {
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => version,
  );
  return st;
}

/* ---------- uploaded pictures, kept in this browser only (IndexedDB) ---------- */

export const IMG: Record<string, string> = {};
let db: IDBDatabase | null = null;

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    try {
      const r = indexedDB.open("ss-img", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("img");
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(null);
    } catch {
      res(null);
    }
  });
}

function readAll(): Promise<void> {
  return new Promise((res) => {
    if (!db) return res();
    try {
      const rq = db.transaction("img").objectStore("img").openCursor();
      rq.onsuccess = () => {
        const c = rq.result;
        if (c) {
          IMG[String(c.key)] = c.value as string;
          c.continue();
        } else res();
      };
      rq.onerror = () => res();
    } catch {
      res();
    }
  });
}

function put(k: string, v: string | null) {
  try {
    if (!db) return;
    const s = db.transaction("img", "readwrite").objectStore("img");
    if (v == null) s.delete(k);
    else s.put(v, k);
  } catch {
    /* ignore */
  }
}

openDb()
  .then((d) => {
    db = d;
    return readAll();
  })
  .then(() => {
    if (Object.keys(IMG).length) emit();
  });

export function setImage(k: string, v: string | null) {
  if (v == null) delete IMG[k];
  else IMG[k] = v;
  put(k, v);
  emit();
}

let picker: HTMLInputElement | null = null;
let upFor = "";

/** Open the file chooser and store the picture under key `k`, cropped to a 192px square. */
export function requestUpload(k: string) {
  if (!picker) {
    picker = document.createElement("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.hidden = true;
    document.body.appendChild(picker);
    picker.addEventListener("change", () => {
      const f = picker!.files && picker!.files[0];
      picker!.value = "";
      if (!f || !upFor) return;
      const key = upFor;
      const url = URL.createObjectURL(f);
      const im = new Image();
      im.onload = () => {
        const S = 192;
        const cv = document.createElement("canvas");
        cv.width = cv.height = S;
        const k2 = Math.max(S / im.width, S / im.height);
        const w = im.width * k2;
        const h = im.height * k2;
        cv.getContext("2d")!.drawImage(im, (S - w) / 2, (S - h) / 2, w, h);
        URL.revokeObjectURL(url);
        try {
          setImage(key, cv.toDataURL("image/jpeg", 0.85));
        } catch {
          /* ignore */
        }
      };
      im.onerror = () => URL.revokeObjectURL(url);
      im.src = url;
    });
  }
  upFor = k;
  picker.click();
}

/* ---------- cross-tab jumps (open one card and scroll to it) ---------- */

/** id of the <details> to open and scroll to, bumped on every jump so views remount their open state */
export const nav = { id: "", n: 0 };

/** Open the system build of one character in the build tab */
export function goChar(n: string) {
  nav.id = "g-" + n;
  nav.n++;
  update((s) => {
    s.view = "build";
    s.bv = "sys";
    s.gopen = n;
    s.q = "";
  });
}

/** Open one community build in the build tab */
export function goBuild(id: string) {
  nav.id = "b-" + id;
  nav.n++;
  update((s) => {
    s.view = "build";
    s.bv = "com";
    s.q = "";
  });
}
