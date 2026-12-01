# Clouzy English Version Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve the whole site in English at `/` and in Vietnamese at `/vi/`, with a language switch that keeps the current page.

**Architecture:** All copy moves behind one typed bundle per locale (`src/content/{en,vi}`), read through a `LocaleProvider` + `useContent()` hook instead of direct `@/content/vi/*` imports. Two route groups with their own root layouts (`(en)` at `/`, `(vi)` under `/vi/`) render the same view components inside the right provider, so `<html lang>`, metadata and hreflang are correct per page. English copy is written in three parallel content tasks, each mirroring the Vietnamese content tests.

**Tech Stack:** unchanged (Next.js 16.4.6 static export, React 19.3, TypeScript strict, Tailwind 4, motion, Vitest).

**Task order:** Task 1 → Task 2 → Tasks 3, 4, 5 in parallel (only after Task 2 lands, since Task 3 needs the `viBanner` key) → Task 6.

**Spec:** `docs/superpowers/specs/2026-12-01-clouzy-english-design.md` (decisions in §6). Parent spec: `docs/superpowers/specs/2026-11-30-cloud-playground-design.md`.

## Global Constraints

- All Phase 1/2 Global Constraints still apply (static export, `trailingSlash`, no copy literals in components, `motion-safe:`, `useReducedMotion`, tap alternative to drag, `dvh`, lens never enters sim/layout).
- English is the default at `/`; Vietnamese lives under `/vi/`. Every internal link keeps the current locale.
- EN bundle has exactly the same shape as VI (same keys, step ids, quiz ids and correct-option positions). TypeScript must fail if a key is missing.
- English tech copy keeps every AWS claim and its hedge ("by default", "roughly", "not automatic", "designed for", "practically"), checked against the chapter's `sources` pages. EN content tests are at least as strict as the VI ones.
- No Vietnamese text on English pages except the words "bánh mì"/"Bánh mì".
- Progress storage key stays `clouzy:v1`, shared by both locales.
- Origin `https://clouzy.vercel.app`; `x-default` → English.
- Commits: author `jaycenguyendev` (repo config), **no** Co-Authored-By/Claude trailer.

## Review Focus

1. **Language switch on a chapter, the journey, the summary and the landing**: lands on the same page in the other locale, never on `/vi/vi/` or a 404. → Task 2 test `switchLocalePath round-trips every route`.
2. **Leftover Vietnamese on an English page** (a string missed in a component or a content function output). → Task 6 test `english bundle has no Vietnamese text`.
3. **Returning learner who finished chapters in VI opens EN**: same stops lit, same track. → Task 2 test `progress is shared across locales`.
4. **Vietnamese visitor holding an old link**: sees the "Xem bằng tiếng Việt →" banner once, dismissal sticks, and the banner never shows on `/vi/` pages or for non-Vietnamese browsers. → Task 2 banner tests.
5. **Search/preview crawlers**: every built page has the right `lang`, canonical and hreflang pair. → Task 6 build check over `out/**/index.html`.

---

## File Structure

```
src/content/types.ts            + SiteBundle type (shape of a whole locale)
src/content/vi/index.ts         viBundle: SiteBundle
src/content/en/*.ts, index.ts   enBundle: SiteBundle (stubs in Task 1, real copy in Tasks 3–5)
src/content/index.ts            bundles: Record<Locale, SiteBundle>
src/lib/locale.ts               Locale, localePath, switchLocalePath, localeFromPath
src/lib/LocaleProvider.tsx      LocaleProvider, useLocale, useContent
src/views/*.tsx                 page bodies shared by both route trees
src/app/(en)/layout.tsx + pages      lang="en", root at /
src/app/(vi)/layout.tsx + (vi)/vi/*  lang="vi"; the root layout sits in the group (Next 16 multiple-root-layouts rule), pages under (vi)/vi/
src/app/global-not-found.tsx         experimental.globalNotFound in next.config.ts (multiple root layouts → no single layout for a 404)
src/app/sitemap.ts, robots.ts
src/lib/fonts.ts                     one Be Vietnam Pro instance imported by both layouts
src/components/LanguageSwitch.tsx, ViBanner.tsx
```

---

### Task 1: Locale plumbing (behaviour unchanged, still Vietnamese)

**Files:** Create `src/lib/locale.ts`, `src/lib/LocaleProvider.tsx`, `src/content/vi/index.ts`, `src/content/en/index.ts` + one stub per content file, `src/content/index.ts`; Modify `src/content/types.ts` and every file importing `@/content/vi/*` (≈23, incl. `src/scene/skins/*`, chapter skins); Test `src/lib/locale.test.ts`, `src/lib/LocaleProvider.test.tsx`.

**Interfaces (Produces):**
```ts
// locale.ts
export type Locale = 'en' | 'vi';
export const DEFAULT_LOCALE: Locale = 'en';
export function localePath(locale: Locale, path: string): string;      // ('en','/journey/') → '/journey/'; ('vi','/journey/') → '/vi/journey/'; ('vi','/') → '/vi/'
export function localeFromPath(pathname: string): Locale;               // '/vi' or '/vi/...' → 'vi', else 'en'
export function switchLocalePath(pathname: string, to: Locale): string; // strips/adds '/vi', always ends with '/'
// content/types.ts
export interface SiteBundle { site; chapters; scene; summary; scaling; cloud; ec2; s3; rds; az }  // each typed with the existing content types; add a named type for any module that has none (site, summary, scene, chapters)
// LocaleProvider.tsx ('use client')
export function LocaleProvider(p: { locale: Locale; children: React.ReactNode }): JSX.Element;
export function useLocale(): Locale;
export function useContent(): SiteBundle;     // bundles[useLocale()]
```
Content stubs: each `src/content/en/<file>.ts` re-exports the VI module (`export { cloudContent } from '../vi/cloud'`) so later tasks replace one file each without touching shared files. Module-level skins that read content (`src/scene/skins/*`, `src/chapters/*/skins.tsx`) become factories taking the bundle (e.g. `createTechSkin(scene)`), built in the chapter with `useMemo`. Internal links use `localePath(useLocale(), '/journey/')`. Root `src/app/layout.tsx` wraps children in `<LocaleProvider locale="vi">` for now.

- [ ] **Step 1: Write failing tests:** `localePath` (the three cases above), `localeFromPath('/vi/') === 'vi'`, `localeFromPath('/vi/chapters/s3/') === 'vi'`, `localeFromPath('/video/') === 'en'`, `localeFromPath('/') === 'en'`; `switchLocalePath('/chapters/ec2/', 'vi') === '/vi/chapters/ec2/'`, `switchLocalePath('/vi/summary/', 'en') === '/summary/'`, `switchLocalePath('/vi', 'en') === '/'`, `switchLocalePath('/', 'vi') === '/vi/'`; provider: `useContent()` returns `bundles.vi` under `locale="vi"` and `bundles.en` under `locale="en"`; `useLocale` outside a provider throws.
- [ ] **Step 2: Run** `npx vitest run src/lib/locale.test.ts src/lib/LocaleProvider.test.tsx` → FAIL (missing modules).
- [ ] **Step 3: Implement**, then convert every content import to `useContent()` / factories and every hard-coded internal path to `localePath`. `grep -rn "@/content/vi" src --include='*.ts*' | grep -v '\.test\.' | grep -v '^src/content'` must return nothing. Sim-generated strings shown in the UI must be locale-neutral: rename `BUCKET` in `src/sim/s3/engine.ts` to `clouzy-banh-mi-shop` (update its tests), and check RDS order ids / any other sim string that reaches the DOM.
- [ ] **Step 4: Run** `npm test && npm run typecheck && npm run lint && npm run build` → all pass, existing 268 tests unchanged in meaning (tests that render components **must** wrap them in `LocaleProvider locale="vi"`, since `useLocale` throws outside a provider).
- [ ] **Step 5: Commit** `refactor: read copy through a locale bundle`.

---

### Task 2: Routes, language switch, banner and SEO

**Files:** Create `src/views/{Landing,Journey,Chapter,Summary}View.tsx` (bodies moved from `src/app`), `src/lib/fonts.ts`, `src/app/(en)/layout.tsx`, `src/app/(en)/{page.tsx,journey/page.tsx,chapters/[slug]/page.tsx,summary/page.tsx}`, `src/app/(vi)/layout.tsx` with pages under `src/app/(vi)/vi/`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/global-not-found.tsx` (English, imports globals.css + font, link to `/` and `/vi/`; enable `experimental.globalNotFound` in `next.config.ts` — if static export does not emit `out/404.html` from it, record a ruling and rely on Vercel's default 404), `src/components/LanguageSwitch.tsx`, `src/components/ViBanner.tsx`, `src/lib/seo.ts`; Delete `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/journey`, `src/app/chapters`, `src/app/summary` (moved); Modify `src/components/SiteHeader.tsx`, `TrackPicker.tsx`; Tests `src/components/LanguageSwitch.test.tsx`, `ViBanner.test.tsx`, `src/lib/seo.test.ts`, `src/app/progress-across-locales.test.tsx`, move/adjust `src/app/chapters/[slug]/page.test.tsx`.

**Interfaces:**
```ts
// seo.ts
export const ORIGIN = 'https://clouzy.vercel.app';
export function alternates(path: string, locale: Locale): { canonical: string; languages: Record<'en' | 'vi' | 'x-default', string> };
// LanguageSwitch.tsx: <LanguageSwitch /> renders two links "EN" / "VI", current one aria-current="page", hrefs from switchLocalePath(usePathname(), …)
// ViBanner.tsx: <ViBanner /> — EN pages only; visible after mount when navigator.languages[0] or navigator.language starts with 'vi' and localStorage 'clouzy:vi-banner-dismissed' !== '1'; link to switchLocalePath(pathname,'vi'); dismiss button sets the key (try/catch). Its text is Vietnamese by design, so it lives at `bundles.vi.site.viBanner` ({ text: 'Xem bằng tiếng Việt →', dismiss: 'Đóng' }) and ViBanner reads `bundles.vi` directly — the EN bundle stays free of Vietnamese. Add the `viBanner` key to the site type; the EN stub copies it and Task 3 sets English placeholders that are never shown
```
Each layout: own `<html lang>`, the Be Vietnam Pro font, `LocaleProvider`, `ProgressProvider`, `SiteHeader`; `generateMetadata` per page returns title/description from that locale's bundle plus `alternates(path, locale)` and `metadataBase: new URL(ORIGIN)`. Header hides on `/` and `/vi/`; the landing shows `LanguageSwitch` in its top-right corner. `sitemap.ts` lists every route in both locales with `alternates.languages`; `robots.ts` allows all and points to the sitemap. Both need `export const dynamic = 'force-static'` for static export.

- [ ] **Step 1: Write failing tests:**
  - `switchLocalePath round-trips every route` → for each of `/`, `/journey/`, `/summary/`, `/chapters/<each slug>/`: `switchLocalePath(switchLocalePath(p,'vi'),'en') === p`
  - LanguageSwitch: on pathname `/chapters/s3/` the VI link href is `/vi/chapters/s3/` and EN has `aria-current="page"`
  - ViBanner: shows for `navigator.language = 'vi-VN'` on an EN page; hidden for `'en-US'`; hidden after clicking dismiss and on remount; never rendered inside `LocaleProvider locale="vi"`; storage throwing → still renders without crashing
  - seo: `alternates('/chapters/ec2/','vi')` → canonical `https://clouzy.vercel.app/vi/chapters/ec2/`, languages en `https://clouzy.vercel.app/chapters/ec2/`, vi `…/vi/chapters/ec2/`, x-default = en URL
  - `progress is shared across locales` → save `{track:'tech', completed:['s3']}` once; JourneyView under `locale="en"` and under `locale="vi"` both show the s3 stop `data-state="done"`
  - chapter route `generateStaticParams` returns all six slugs in both trees
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test && npm run typecheck && npm run lint && npm run build` → pass; `out/index.html`, `out/vi/index.html`, `out/vi/chapters/az/index.html`, `out/sitemap.xml`, `out/robots.txt`, `out/404.html` exist; `grep -o '<html lang="[a-z]*"' out/index.html out/vi/index.html` → `en`, `vi`.
- [ ] **Step 5: Commit** `feat: serve English at / and Vietnamese under /vi/`.

---

### Tasks 3–5: English copy (run in parallel; each touches only its own `src/content/en/*` files and tests)

Shared rules for all three (recommended model: Opus — this is pure writing for a recruiter audience):
- Replace the stub re-export with a real English module of the same exported name and type.
- Copy each VI content test file to `src/content/en/<name>.test.ts` and translate every assertion: same structural checks; every Vietnamese forbidden/required regex becomes its English equivalent (e.g. `/luôn rẻ hơn/` → `/always cheaper/i`; required "vài phút" → `/a few minutes/i`; "mặc định" → `/by default/i`; "không tự động" → `/not automatic/i`). No check may be dropped.
- Fetch each source URL in the chapter's `sources` and confirm every English tech sentence against it (the pages are in English; prefer AWS's own wording where natural).
- Nontech lens keeps the bánh mì shop: introduce it once as "a Vietnamese bánh mì shop", then customers / doorman / kitchens / order book / storage room with tickets / buildings in one city.
- Natural, concise English a recruiter would read as native; no literal translation.
- Run `npx vitest run src/content/en` and `npm run typecheck` before committing.

### Task 3: English copy — site, chapters list, scene labels, summary, chapter 5
Files: `src/content/en/{site,chapters,scene,summary,scaling}.ts` + tests. Landing title "Cloud," + highlight "as easy as making bánh mì"; lens switch label "Technical view"; summary hosting line "This is a static site, running on Vercel."; `site.viBanner` in EN gets English text ("View in Vietnamese →", "Close"), never displayed. Commit `feat(content): english site, summary and chapter 5`.

### Task 4: English copy — chapters 1, 2, 3
Files: `src/content/en/{cloud,ec2,s3}.ts` + tests. Commit `feat(content): english chapters 1-3`.

### Task 5: English copy — chapters 4, 6
Files: `src/content/en/{rds,az}.ts` + tests (az zone-step functions return English for every zone). Commit `feat(content): english chapters 4 and 6`.

For each of Tasks 3–5: **Step 1** write the translated tests → **Step 2** run, they FAIL against the Vietnamese stub → **Step 3** write the copy → **Step 4** run → PASS → **Step 5** commit.

---

### Task 6: No-Vietnamese check, build check, deploy

**Files:** Test `src/content/en/no-vietnamese.test.ts`; Create `scripts/check-built-pages.mjs`.

- [ ] **Step 1: Write failing/guard tests:**
  - `every English view renders without Vietnamese` → render LandingView, JourneyView, SummaryView and each chapter at its first step under `LocaleProvider locale="en"` (+ ProgressProvider storage null); scan `document.body.textContent` plus every `aria-label` and `title` attribute with the diacritic regex below after removing `/bánh mì/gi`
  - `english bundle has no Vietnamese text` → walk `bundles.en` recursively; call every function value with sample args (`'a'|'b'|'c'` for zones, `1`, `'i-1'`); every string, after removing `/bánh mì/gi`, must not match `/[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/`. Run once against the stubs to see it FAIL (if Tasks 3–5 are not merged yet), else it guards.
- [ ] **Step 2:** `scripts/check-built-pages.mjs` reads every `out/**/index.html`: `lang` is `vi` iff the path starts with `out/vi/`; each has `<link rel="canonical">` and hreflang `en`, `vi`, `x-default` (match the attribute name case-insensitively: React may emit `hrefLang`); exit non-zero on any miss. Add `"check:pages": "node scripts/check-built-pages.mjs"`.
- [ ] **Step 3: Run** `npm run lint && npm run typecheck && npm test && npm run build && npm run check:pages` → all pass.
- [ ] **Step 4:** Browser check on the built site (served locally): `/` landing in English → door → journey → one chapter played to done → ⇄ → switch to VI on that chapter → same chapter in Vietnamese → back. At 375px no horizontal scroll on `/`, `/vi/`, `/chapters/rds/`. Ask the owner before driving the shared preview pane.
- [ ] **Step 5: Commit** `test: guard english copy and built page metadata`, then `npx vercel deploy --prod` and check `https://clouzy.vercel.app/`, `/vi/`, `/chapters/s3/`, `/vi/chapters/s3/`, `/sitemap.xml` return 200 with the right `lang`.
