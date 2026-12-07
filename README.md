# Stella Sora Team Ranking

**Use it online:** https://tharattaps.github.io/Stella-Sora-Team-Ranking/

React port of the Stella Sora Team Ranking artifact (`reference/artifact-original.html`).
Thai UI with an English switch (ไทย / EN in the header). English skill text as on the Stella Sora Wiki.

**Stack:** Vite + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui (Radix Tabs), lucide icons.

```
npm install
npm run dev      # http://localhost:5173
npm run build
npm run deploy   # build and publish dist/ to the gh-pages branch (GitHub Pages)
```

Run it locally without Node: download `dist/` from the `gh-pages` branch and serve the folder with any static server.

## English

Thai is the source text everywhere; data files are not edited. `src/i18n/en.dict.json` maps each Thai text to English,
and `src/i18n/translate.ts` swaps rendered text when EN is picked (whole text first, `#` for numbers, a few name
patterns, then known phrases). After changing Thai text, list what still needs an English entry with:

```
node tools/thai-strings.mjs --missing
```

In dev, `window.__i18nMiss` lists texts that fell back to phrase matching and could use a full entry.

## Layout

| Path | What |
|---|---|
| `src/data/*.ts` | All data, generated from the original `<script>` by `tools/extract.mjs`. Do not edit numbers or text by hand. |
| `src/lib/calcModel.js` | Damage model for Kaede, Leafia, Karin, copied verbatim from `reference/data/calc.js`. |
| `src/lib/core.ts` | Team, build, Emblem and sheet rules, ported one to one from the original. |
| `src/lib/store.ts` | State in `localStorage` (`ss-rank2`, same key as the original), uploaded pictures in IndexedDB (`ss-img`). |
| `src/views/*` | The nine tabs. |
| `reference/` | Original artifact, handoff prompt and the wiki-checked source files. |

Regenerate data after changing the original:

```
node tools/extract.mjs reference/artifact-original.html reference/data src/data
```

The script also checks that the wiki potentials, skills and card types in the artifact match
`reference/data/wikipot.txt`, `skills1.txt` + `skills2.txt` and `cl.txt` line for line.
