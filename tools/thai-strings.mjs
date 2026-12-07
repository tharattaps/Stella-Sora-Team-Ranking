// List every Thai text fragment in src (for keeping src/i18n/en.ts complete). Usage: node tools/thai-strings.mjs [--missing]
import fs from "node:fs";
import path from "node:path";
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const q = path.join(d, f);
    if (fs.statSync(q).isDirectory()) { if (f !== "i18n") walk(q); } else if (/\.(tsx?|js|html)$/.test(f)) files.push(q);
  }
})("src");
const seen = new Map();
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  // split on code delimiters; keep runs that contain Thai
  for (let part of s.split(/["`<>{}\n]|\$\{|\n/)) {
    if (!/[\u0E00-\u0E7F]/.test(part)) continue;
    part = part.trim().replace(/^[+,:;)(\s]+|[+,(\s]+$/g, "");
    if (part && !seen.has(part)) seen.set(part, f);
  }
}
let have = {};
if (process.argv.includes("--missing")) have = (await import("../src/i18n/en.dict.json", { with: { type: "json" } })).default;
const out = [...seen].filter(([k]) => !(k in have));
for (const [k, f] of out) console.log(path.basename(f) + "\t" + k);
console.error(out.length + " fragments");
