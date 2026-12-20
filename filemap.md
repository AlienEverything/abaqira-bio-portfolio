# filemap

- `CLAUDE.md` — agent rules, run commands
- `README.md` — what the site is, how to run it
- `.gitignore` — OS junk only
- `docs/SPEC.md` — design, i18n, structure decisions
- `docs/PLAN.md` — task list
- `index.html` — whole page, all static content in AR + EN; inline head script applies the saved language before paint
- `css/style.css` — tokens, layout, shared components (top bar, nav, hero, contents, topic skeleton, enrichment, s2/s6 static content)
- `css/tools/<name>.css` — per-tool styles, scoped under `#tool-<name>` (organelles, photo, resp, decoder, thermo, hormones)
- `js/i18n.js` — language state + toggle wiring; exports `getLang()`, `setLang(lang)`, `t({ar, en})`, `onLangChange(fn)`; fires `langchange` on `document`
- `js/main.js` — loads each tool with its own dynamic import (one failing tool can't break the rest), section-nav highlight, reveal-on-scroll
- `js/tools/<name>.js` — per-tool module exporting `init(root)`
