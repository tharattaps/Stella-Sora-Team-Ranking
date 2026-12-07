# Stella Sora Team Ranking

React port of the Stella Sora Team Ranking artifact (`reference/artifact-original.html`).
Thai UI, English skill text as on the Stella Sora Wiki.

**Stack:** Vite + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui (Radix Tabs), lucide icons.

```
npm install
npm run dev      # http://localhost:5173
npm run build
```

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
