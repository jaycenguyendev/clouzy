# Clouzy Redesign (Direction A) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole site to mockup A (espresso + bánh mì gold, serif display type, cinematic landing) without changing simulations or lesson content.

**Architecture:** New palette and a display font become Tailwind tokens; shared frame components (header, ChapterFrame/Shell/After, LensToggle, Quiz, JourneyMap, SummaryDiagram) adopt them, so all six chapters inherit the look; chapter skins replace hard-coded hex with tokens; the landing is rebuilt to the mockup.

**Runs on branch `feat/english` after English Tasks 3–5 and before English Task 6** (Task 6's no-Vietnamese DOM scan then also covers the new landing copy).

**Spec:** `docs/superpowers/specs/2026-12-01-clouzy-redesign-design.md`; visual reference `design/mockups/redesign-a.html` (source of truth for look).

## Global Constraints
- All existing constraints hold (no copy in components, `motion-safe:`, `useReducedMotion`, `dvh`, tap alternative, lens never enters sim/layout, both locales).
- Tokens (names kept, values changed): `--bg #120d09`, `--surface #1b140e`, `--surface-2 #241a12`, `--text #f4ead9`, `--muted #a8977f`, `--glow #e2a54a`, `--ok #9cc77a`, `--warn #f3d08a`, `--danger #ef6f5e`, `--nontech-accent #e2a54a`, `--tech-accent #7cc4ff`; new `--line #3a2c20`, `--accent-2 #f3d08a`.
- Display font: Playfair Display via `next/font/google` (subsets latin + vietnamese) exposed as `--font-display` / Tailwind `font-display`; body stays Be Vietnam Pro.
- No hard-coded hex colours in `src/**/skins*.tsx`, `src/scene/**`, `src/components/**` except inside SVG gradient stops for the bánh mì/cloud art.
- No horizontal scroll at 375px; every animation off under reduced motion.
- Commits: author jaycenguyendev, **no** Claude trailer.

## Review Focus
1. Contrast: muted text and thin borders on the espresso background stay readable (WCAG AA for body text). → R1 test `palette meets contrast` (compute contrast ratio of text/bg ≥ 7, muted/bg ≥ 4.5, accent/bg ≥ 4.5).
2. Tech lens still reads as "technical" after the palette shift. → R3 uses `--tech-accent` for tech skins; checked in R4 screenshots.
3. Landing on a phone: art above text, no overflow, doors tappable. → R2 test + R4 check.
4. Reduced motion: halo, bob, particles and ghost word static. → R2 test.
5. Both locales: new landing strings exist in vi and en. → R2 content test.

---

### R1: Tokens, fonts, guard
**Files:** Modify `src/app/globals.css`, `src/lib/fonts.ts`, both route-group layouts; Create `src/lib/palette.test.ts`, `scripts/check-hex.mjs` (+ `"check:hex"` script).
- [ ] Step 1: failing test `palette meets contrast` (parse the token values from globals.css; WCAG ratio helper in the test) and `check:hex` reporting current hard-coded hex in skins/components (expected to fail now).
- [ ] Step 2: run → FAIL. Step 3: set tokens/fonts; add `.btn-outline`, `.eyebrow`, `.card-line` utilities via `@utility` or components. Step 4: tests pass (`check:hex` still fails until R3 — allowed to be red only until R3; note in commit). Step 5: commit `style: espresso palette and display font`.

### R2: Landing rebuilt to mockup A
**Files:** Modify `src/views/LandingView.tsx`/`src/components/TrackPicker.tsx`, `src/components/DoorArt.tsx`; Create `src/components/HeroArt.tsx`; Modify `src/content/{vi,en}/site.ts` + `src/content/types.ts` (new `landing` keys: `eyebrow`, `lead`, `cta`, `quote`, `quoteSmall`, `doorsSub.{nontech,tech}`, `scrollHint`, `footnote`, `ghostWord`).
- [ ] Step 1: failing tests: landing shows every new key in vi and en; clicking a door still sets the track and navigates (existing tests stay); under mocked reduced motion `[data-anim]` elements have no animation class; at 375px class layout stacks (`flex-col` / grid-cols-1 on the hero container).
- [ ] Steps 2–4: FAIL → implement exactly the mockup's three-column hero (stack on phones, art first) → PASS. CTA "Bắt đầu hành trình" goes to the saved track's journey or selects nontech when none. Step 5: commit `feat(landing): cinematic hero`.

### R3: Shared frames, chapters, journey, summary, 404, banner
**Files:** Modify `src/components/{SiteHeader,ChapterShell,ChapterFrame,ChapterAfter,LensToggle,Quiz,JourneyMap,SummaryDiagram,LanguageSwitch,ViBanner,Palette,AnimatedNumber}.tsx`, `src/app/global-not-found.tsx`, every `src/chapters/*/skins.tsx`, `src/scene/skins/*`, `src/scene/Scene.tsx`, chapter overlay components with colours; content keys for chapter eyebrow (`site.chapter.eyebrow` = "Chương" / "Chapter").
- [ ] Step 1: failing tests: ChapterFrame renders an eyebrow `Chương 05` / `Chapter 05` from the chapter order; `npm run check:hex` passes.
- [ ] Steps 2–4 → implement per spec (serif headings with one italic accent phrase where content allows, stage card with warm halo, pill lens switch, meters with serif numbers, journey stops as thin-line cards with gold glow for done) → PASS; all existing tests pass. Step 5: commit `style: apply espresso design to chapters and pages`.

### R4: Visual verification
- [ ] Build, serve `out/`, screenshot at 1280 and 375: `/`, `/vi/`, `/journey/`, one chapter per lens mid-play, `/summary/` with progress, 404. Check console, horizontal scroll, contrast by eye, reduced motion (emulate via CSS media query in DevTools or by JS matchMedia override). Fix anything found (with a test when behaviour, not just style). Share screenshots with the owner. Commit fixes `fix(style): …`.
