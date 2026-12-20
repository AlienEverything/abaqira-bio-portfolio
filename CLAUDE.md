# Abaqira biology portfolio

Static site: HTML + CSS + vanilla ES modules, no build step. Hosted on GitHub Pages from `main` / root.

## Run
- Serve locally: `npx http-server -p 8080 -c-1` in this folder (no `python` on PATH here), open http://localhost:8080 (ES modules need http, not file://).
- Self-tests (decoder, photo): http://localhost:8080/?test (see console).
- After editing `parts/*.html` run `node scripts/merge-parts.mjs`; index.html regions between `<!-- part:NAME -->` markers are generated (edit the part, not index.html).

## Conventions
- Arabic is default (`lang="ar" dir="rtl"`). Every visible string exists in both languages: inline `<span lang="ar">` + `<span lang="en">` for static text; `t({ar, en})` from `js/i18n.js` for JS text, re-rendered in `onLangChange`.
- Logical CSS properties only (`margin-inline-start`, not `margin-left`). Graphs and chemical equations sit in `dir="ltr"` wrappers.
- Each tool lives in `js/tools/<name>.js` + `css/tools/<name>.css`, exports `init(root)`, and touches nothing outside `#tool-<name>`.
- Colours and type come from tokens in `css/style.css` `:root`. No new colours.
- Respect `prefers-reduced-motion`. Tap targets ≥ 44px. Hover styles only inside `@media (hover: hover)`.
- No placeholders anywhere. Never claim physical lab work or show fake photos: achievements are virtual labs (data computed from our simulators), calculations, decoded real sequences, SVG posters, quizzes. See `docs/ACHIEVEMENTS.md`.

## Docs
`docs/SPEC.md` (design + i18n rules), `docs/PLAN.md` (tasks), `filemap.md` (file index — update when adding files).
