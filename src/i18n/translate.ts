// English layer. Thai stays the source text everywhere (data files are not edited).
// When English is on, rendered Thai text and labels are swapped for entries in en.dict.json:
// an exact match on the whole text first, otherwise each known Thai phrase inside it (longest first).
// Keep the dictionary complete with: node tools/thai-strings.mjs --missing
import EN from "./en.dict.json";

const DICT = EN as Record<string, string>;
const THAI = /[฀-๿]/;
// Thai has no spaces between words, so short entries would match inside other words. They only match whole texts.
const keys = Object.keys(DICT)
  .filter((k) => k.length >= 8 && !k.includes("#"))
  .sort((a, b) => b.length - a.length);
const NUM = /\d+(?:[.,]\d+)*/g;
/** Texts built around names (character, element, source). Whole-text patterns, tried before the phrase fallback. */
const PATTERNS: [RegExp, string][] = [
  [/^ตัวหลัก (.+) เป็น (\w+)$/, "Main $1 is $2"],
  [/^ซัพ (.+) เป็น (\w+)$/, "Support $1 is $2"],
  [/^ธาตุเดียวกันทั้งทีม \((\w+)\)$/, "Whole team one element ($1)"],
  [/^(.+) ธาตุ (\w+) ไม่ตรงกับตัวหลัก \((\w+)\)$/, "$1 is $2, not the main's element ($3)"],
  [/^ตรงกับทีมจากแหล่ง \((.+)\)$/, "Matches a source team ($1)"],
  [/^ตัวครบตามทีมจากแหล่ง แต่ตำแหน่งต่างไป \((.+)\)$/, "Same members as a source team, in different positions ($1)"],
  [/^\(รวมรอบปัจจุบัน (.+)\)$/, "(including current round $1)"],
  [/^ธาตุ (\w+) ตรงจุดอ่อนของ$/, "$1 element hits the weakness of"],
  [/^ตัวสำรองตามแหล่ง \(แทน (.+)\)$/, "Source alternate (instead of $1)"],
  [/^ระบบเติมแทน (.+)$/, "System fill-in for $1"],
  [/^อัปโหลดรูป (.+)$/, "Upload image: $1"],
  [/^· สมาชิกในบิลด์นั้น: (.+)$/, "· members in that build: $1"],
];
/** Short connecting words, applied inside lists after the phrase fallback */
const INLINE: [RegExp, string][] = [
  [/ กับ /g, " with "],
  [/ เป็นตัวหลัก/g, " as main"],
  [/ หรือ /g, " or "],
];

/** Texts that needed the phrase fallback (dev only), to add as full entries */
export const MISSES = new Set<string>();
const PHRASE = new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
const WORD = /[A-Za-z0-9%)]/;

const cache = new Map<string, string>();
export function toEnglish(s: string): string {
  if (!THAI.test(s)) return s;
  const hit = cache.get(s);
  if (hit !== undefined) return hit;
  const lead = s.match(/^\s*/)![0];
  const tail = s.match(/\s*$/)![0];
  const core = s.trim();
  let out = DICT[core];
  if (out === undefined) {
    // numbers vary (counts, dates): "มี # ตัว" matches "มี 12 ตัว"
    const nums = core.match(NUM);
    const tpl = nums && DICT[core.replace(NUM, "#")];
    if (tpl) {
      let i = 0;
      out = tpl.replace(/#/g, () => nums[i++] ?? "#");
    }
  }
  if (out === undefined) {
    const p = PATTERNS.find(([re]) => re.test(core));
    if (p) out = core.replace(p[0], p[1]);
  }
  if (out === undefined) {
    if (import.meta.env.DEV) MISSES.add(core);
    out = core.replace(PHRASE, (m, at: number, all: string) => {
      const en = DICT[m];
      const before = at > 0 && WORD.test(all[at - 1]) ? " " : "";
      const after = at + m.length < all.length && /[A-Za-z0-9(]/.test(all[at + m.length]) ? " " : "";
      return before + en + after;
    });
    for (const [re, en] of INLINE) out = out.replace(re, en);
  }
  out = lead + out + tail;
  cache.set(s, out);
  return out;
}

if (import.meta.env.DEV) (window as unknown as { __i18nMiss: Set<string> }).__i18nMiss = MISSES;

const ATTRS = ["aria-label", "title", "placeholder"];
// kept on window so a hot-reloaded copy of this module can stop the previous observer
const G = window as unknown as { __ssObserver?: MutationObserver | null };

/** Write only when the text changes: writing the same value still fires the observer and would loop */
function setText(t: Text) {
  if (!THAI.test(t.data)) return;
  const en = toEnglish(t.data);
  if (en !== t.data) t.data = en;
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return setText(root as Text);
  if (!(root instanceof Element)) return;
  const all = [root, ...root.querySelectorAll("*")];
  for (const el of all) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && THAI.test(v)) {
        const en = toEnglish(v);
        if (en !== v) el.setAttribute(a, en);
      }
    }
  }
  const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = it.nextNode(); n; n = it.nextNode()) setText(n as Text);
}

/** Start or stop translating the page. React keeps rendering Thai; this rewrites it in place. */
export function applyLang(lang: "th" | "en", root: HTMLElement) {
  document.documentElement.lang = lang;
  G.__ssObserver?.disconnect();
  G.__ssObserver = null;
  if (lang !== "en") return;
  walk(root);
  const observer = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "characterData") walk(m.target);
      else if (m.type === "attributes") walk(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  G.__ssObserver = observer;
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
