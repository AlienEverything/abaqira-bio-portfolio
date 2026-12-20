# filemap

- `CLAUDE.md` — agent rules, run commands
- `README.md` — what the site is, how to run it
- `.gitignore` — OS junk only
- `docs/SPEC.md` — design, i18n, structure decisions
- `docs/PLAN.md` — task list
- `index.html` — whole page, all static content in AR + EN; inline head script applies the saved language before paint
- `css/style.css` — tokens, layout, shared components (top bar, nav, hero, contents, topic skeleton, enrichment, s2/s6 static content, shared achievement blocks: .works .work .fig .data-table .calc .callout .learned ul, hero .hero-meta .stats)
- `css/tools/<name>.css` — per-tool styles, scoped under `#tool-<name>` (organelles, photo, resp, decoder, thermo, hormones)
- `js/i18n.js` — language state + toggle wiring; exports `getLang()`, `setLang(lang)`, `t({ar, en})`, `onLangChange(fn)`; fires `langchange` on `document`
- `js/main.js` — loads each tool with its own dynamic import (one failing tool can't break the rest), section-nav highlight, reveal-on-scroll; then `quiz.js`, then (after all tools settle) `sections/s1..s8.js`
- `js/tools/<name>.js` — per-tool module exporting `init(root)`
- `parts/<name>.html` — source for each `<!-- part:NAME -->` region of index.html: `s1`..`s8` (topic bodies), `hero-stats` (achievement record strip), `references`. `parts/.ready` is a worker flag only
- `scripts/merge-parts.mjs` — `node scripts/merge-parts.mjs`: copies parts/*.html into index.html between part markers (idempotent)
- `js/sections/sN.js` — per-section interactive bits, `export function init(sectionEl)`, scoped to `#sN`
- `css/sections/sN.css` — per-section styles, every selector under `#sN`
- `js/quiz.js` — quiz engine: enhances every `.quiz[data-quiz]` (contract in docs/ACHIEVEMENTS.md)
- `css/quiz.css` — quiz styles
