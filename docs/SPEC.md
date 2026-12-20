# SPEC — ملف إنجاز الأحياء · مجموعة العباقرة

## Goal
Year-long biology achievement portfolio (ملف إنجاز) for a Saudi high-school group, published on GitHub Pages. Eight teacher-set topics, each with a useful interactive tool plus a fill-in "نشاط إثرائي من مناهج موهبة" block. Students add photos/results later.

## Non-goals
No build step, no framework, no backend, no analytics, no dark mode, no invented experiment results.

## Stack
Static HTML + CSS + vanilla ES modules. One page: `index.html`. Google Fonts: **Readex Pro** (variable, Arabic + Latin, wght 200–700) for all text. Hosted on GitHub Pages from `main` / root.

## Group
Name: العباقرة (EN: Al-Abaqira — "The Geniuses").
Members, in this order (AR / EN):
حسن الشخص / Hassan Al-Shakhs · علي الغانم / Ali Al-Ghanim · جواد الحسن / Jawad Al-Hassan · محمد الحسن / Mohammed Al-Hassan · محمد العيسى / Mohammed Al-Essa · علي المبارك / Ali Al-Mubarak

## Language (i18n)
- Default Arabic: `<html lang="ar" dir="rtl">`. One button toggles to `lang="en" dir="ltr"` and back. Choice saved in `localStorage["lang"]`.
- An inline script in `<head>` applies the saved language before first paint (no flash).
- **Static text**: both languages inline, side by side: `<span lang="ar">…</span><span lang="en">…</span>` (or block elements with `lang`). CSS hides the inactive one: `html[lang="ar"] [lang="en"], html[lang="en"] [lang="ar"] { display: none !important; }`. Every visible string must have both.
- **JS-generated text**: `import { t, getLang, onLangChange } from './i18n.js'`. `t({ar:'…', en:'…'})` returns the active string. `onLangChange(fn)` fires after every toggle; tools re-render their dynamic text there. The toggle dispatches `document` event `langchange`.
- Toggle button label shows the *other* language: "EN" while Arabic, "ع" while English; `aria-label` "Switch to English" / "التبديل إلى العربية".
- `document.title` updates with the language.
- CSS uses logical properties only (`margin-inline-start`, `inset-inline-end`, `padding-block`, `text-align: start`). Directional icons (arrows) flip with `:dir(rtl)` / `[dir=rtl]`.

## Design direction — "lab notebook"
Warm, hand-made school portfolio, not a SaaS page. Paper, ink, chlorophyll.
- Tokens (in `css/style.css` `:root`):
  - `--paper #f5f1e6` page bg · `--card #fffdf7` panels · `--ink #1c2a22` text · `--ink-2 #4a5a50` secondary text · `--line #ddd5c2` hairlines · `--leaf #2e7d4f` primary · `--leaf-soft #dcebdf` · `--coral #d9603f` highlight/active · `--coral-soft #f8e1d8` · `--sun #e8b53a` small accents only.
  - Radius 14px panels, 999px chips. Shadow: `0 1px 0 var(--line), 0 8px 24px -16px rgb(28 42 34 / .25)`.
  - Type: Readex Pro. Body 17px/1.7 (Arabic needs height). Scale: h1 clamp(2.6rem, 8vw, 5rem) wght 700; section h2 clamp(1.8rem, 5vw, 2.6rem) wght 650; h3 1.2rem 600; small labels .8rem 500 letter-spacing .02em (no letter-spacing on Arabic). Numbers `font-variant-numeric: tabular-nums`.
  - Subtle paper texture: a faint dotted grid via `radial-gradient` on body background (lab notebook dots, 22px spacing, very low contrast).
- Layout: max content width 1080px, page padding-inline clamp(16px, 5vw, 40px).
- **Top bar** (sticky): group name "العباقرة" small mark on the start side, language toggle on the end side. Below it a horizontally scrollable section nav (8 numbered pills, `scroll-snap`, current section highlighted via IntersectionObserver, `aria-current`).
- **Hero**: eyebrow "ملف إنجاز · الأحياء · 2026" / "Achievement Portfolio · Biology · 2026"; huge title "العباقرة"; one line subtitle; six members as "specimen label" chips (card with small leaf-green index number 01–06 and name). A large decorative SVG cell outline drifts slowly behind the title (CSS only, disabled under reduced motion).
- **Contents**: 8 cards grid (2 cols mobile, 4 cols desktop), each: big number, topic title, one-line description, link to section.
- **Each topic section** (`<section id="s1">…<section id="s8">`), same skeleton:
  1. Header: big outlined number "01" (leaf stroke), h2 title, one-sentence intro.
  2. `.tool` panel (card) — interactive tool, mount point `<div class="tool" id="tool-…">` with a no-JS fallback line.
  3. `.learned` — "ماذا تعلمنا؟ / What we learned" with placeholder "سيُضاف لاحقاً / To be added".
  4. `.enrich` — distinct block: coral dashed 2px border, badge "نشاط إثرائي من مناهج موهبة" / "Enrichment activity from Mawhiba curriculum". Grid of 7 labelled fields: العنوان/Title, الهدف/Goal, الأدوات/Materials, الخطوات/Steps, النتائج والصور/Results & photos, الاستنتاج/Conclusion, ربط بالحياة/Real-life link. Each value is placeholder "سيُضاف لاحقاً / To be added" (muted italic-free, ink-2). Results field contains a photo placeholder slot (aspect-ratio 4/3, dashed border, camera icon, text "صورة / Photo").
- **References**: placeholder list. **Footer**: group name + "مدرسة … / School …" placeholder + year.
- Motion: CSS only. Sections fade/slide up 12px on first view (IntersectionObserver adds `.in`), 400ms `cubic-bezier(.2,.7,.2,1)`. Buttons: 120ms press scale .97. Everything disabled under `prefers-reduced-motion: reduce`. No motion on the language toggle beyond instant swap.
- Mobile first: min tap target 44px, `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent` with visible `:focus-visible` rings (coral 2px), hover styles inside `@media (hover:hover)`, `viewport-fit=cover` + safe-area padding on sticky bar, inputs ≥16px font.

## Topics & tools
| # | id | AR | EN | Tool (mount id) |
|---|----|----|----|-----------------|
| 1 | s1 | العضيات الخلوية | Cell organelles | `tool-organelles`: clickable SVG cell, plant/animal toggle |
| 2 | s2 | عمل نماذج الخلايا | Making cell models | static: 3 photo slots + materials table template + build steps template |
| 3 | s3 | عملية البناء الضوئي | Photosynthesis | `tool-photo`: light/CO₂/temp sliders → rate + curve + limiting factor |
| 4 | s4 | التنفس الخلوي | Cellular respiration | `tool-resp`: ATP step counter + aerobic vs anaerobic |
(names for files: organelles, photo, resp, decoder, thermo, hormones)
| 5 | s5 | المنتجات الخلوية | Cellular products | `tool-decoder`: DNA → mRNA → amino acids |
| 6 | s6 | الوقود الحيوي | Biofuel | static: fermentation equation, pros/cons cards, Vision 2030 note |
| 7 | s7 | تنظيم الحرارة | Thermoregulation | `tool-thermo`: body temp slider → feedback responses; camel fact |
| 8 | s8 | الهرمونات | Hormones | `tool-hormones`: gland body map + blood-sugar sim |

Tool behaviour details live in each PLAN.md task.

## File layout
```
index.html          all static content (both languages inline)
css/style.css       tokens, layout, shared components
css/tools/<name>.css  one stylesheet per tool (organelles, photo, resp, decoder, thermo, hormones), all linked from index.html
js/i18n.js          getLang, setLang, t, onLangChange, toggle wiring
js/main.js          nav highlight, reveal-on-scroll, imports tools
js/tools/<name>.js  one ES module per tool, each exports init(root)
```
Each tool module: `export function init(root)`; `main.js` calls it if `#tool-<name>` exists, inside try/catch so one broken tool never breaks the page. Tool modules and their CSS must not touch anything outside their root (scope every selector under `#tool-<name>`).

## Done (MVP)
All 8 sections + hero + contents + references render in AR and EN; toggle works and persists; all 6 tools work with keyboard and touch; no console errors; correct RTL; looks right at 375px and 1280px; live on GitHub Pages.
