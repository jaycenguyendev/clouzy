# Cloud Playground — Phase 1 Implementation Plan (nền tảng + chương 5)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable vertical slice: choose a track, see the journey map, and play chapter 5 (Load Balancer + Auto Scaling) end to end, with the ⇄ lens toggle morphing the live scene.

**Architecture:** Next.js static export. A pure simulation engine (`src/sim/scaling`) feeds a pure layout function that produces one `SceneModel` (nodes + positions). A single SVG `Scene` renders that model through a swappable skin (`tech` / `nontech`), so the toggle changes only the skin while node identity, positions and the running sim stay put. Copy lives in `src/content/vi`, progress in `localStorage` behind a safe wrapper.

**Tech Stack:** Next.js 16.4.6 (App Router, `output: 'export'`), React 19.3.0, TypeScript (strict), Tailwind 4.3.3, motion ^14, Vitest + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-11-30-cloud-playground-design.md`

**Scope:** spec §8 steps 0–2 (mockup, app frame, chapter 5). Later plans: Phase 2 = chapters 1, 2, 3, 4, 6 + summary screen; Phase 3 = deploy to S3 + CloudFront.

## Global Constraints

- Versions match `../jayce-portfolio`: next 16.4.6, react/react-dom 19.3.0, tailwindcss 4.3.3, motion ^14. Node 24.
- `next.config.ts`: `output: 'export'`, `images: { unoptimized: true }`, `trailingSlash: true` (S3 serves `dir/index.html`). No route handlers, server actions, middleware or backend.
- No React Flow. The diagram is our own SVG.
- Lens (`'nontech' | 'tech'`) is never an input to the engine or the layout. Only `Scene`/skins and copy read it.
- All user-facing text lives in `src/content/vi/*`. Components hold no Vietnamese literals.
- Every animation checks `useReducedMotion()` from `motion/react`; with reduced motion, meaning is carried by colour/bars instead of moving dots.
- Every drag interaction has a tap alternative: tap a palette item, then tap a slot.
- Full-height layouts use `dvh`, never `vh` (iOS Safari `100vh` is taller than the visible viewport).
- Fonts load through `next/font` with the `vietnamese` subset, so diacritics never fall back mid-word.
- Simulated time runs at `TIME_SCALE = 30` and the scene shows the badge `⏩ ×30`.
- Tech copy must be checked against the AWS docs listed in Task 6. It must not say or imply that scaling is instant, that the load balancer creates instances, or that Auto Scaling requires a load balancer.
- Explanation per lens is at most 3 paragraphs.
- Code comments only for non-obvious *why* (owner's rule).
- Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Tab backgrounded for minutes, then reopened:** the sim must not jump ahead by minutes of sim time; each frame advances at most `MAX_FRAME_SIM_SEC = 3`. → Task 7 test `clamps large frame gaps`.
2. **Toggling ⇄ while instances are pending and traffic flows:** same instance ids, same sim time, same `readyAt` values after the toggle. → Task 5 test `lens switch keeps node identity`, Task 7 test `toggle mid-sim keeps sim state`.
3. **`localStorage` blocked (private mode, Safari ITP) or holding garbage:** page works with defaults and never throws. → Task 1 tests.
4. **Opening `/chapters/scaling/` directly before ever choosing a track:** chapter renders in the `nontech` lens with a link to choose a track; no crash. → Task 8 test `chapter without track defaults to nontech`.
5. **Phone user who never drags:** tapping a palette item then a slot places it; tapping outside a slot cancels the selection. → Task 7 tests `tap-to-place` and `tap outside cancels`.

---

## File Structure

```
cloud-playground/
  next.config.ts, vitest.config.ts, vitest.setup.ts
  design/mockups/direction-a.html, direction-b.html     # Task 2, throwaway
  src/lib/types.ts            Track, Lens, ChapterSlug
  src/lib/progress.ts         safe localStorage read/write (pure)
  src/lib/ProgressProvider.tsx  React context + useProgress()
  src/lib/scheduler.ts        rAF scheduler + manual scheduler for tests
  src/sim/scaling/constants.ts, types.ts, engine.ts      pure engine
  src/sim/scaling/layout.ts   ScalingState + step -> SceneModel
  src/scene/types.ts          SceneModel, SceneNode, SceneEdge, FlowStats
  src/scene/Scene.tsx, RequestDots.tsx, skins/tech.tsx, skins/nontech.tsx, skins/index.ts
  src/content/types.ts, src/content/vi/chapters.ts, src/content/vi/scaling.ts
  src/components/LensToggle.tsx, SpeedBadge.tsx, Quiz.tsx, ChapterShell.tsx,
                 TrackPicker.tsx, JourneyMap.tsx, SiteHeader.tsx
  src/chapters/scaling/useScalingSim.ts, Palette.tsx, ScalingChapter.tsx
  src/app/layout.tsx, page.tsx, journey/page.tsx, chapters/[slug]/page.tsx, globals.css
```
Tests sit next to their file as `*.test.ts(x)`.

---

### Task 1: Scaffold the app and the progress store

**Files:**
- Create: project scaffold in `cloud-playground/`, `vitest.config.ts`, `vitest.setup.ts`, `src/lib/types.ts`, `src/lib/progress.ts`, `src/lib/ProgressProvider.tsx`
- Test: `src/lib/progress.test.ts`, `src/lib/ProgressProvider.test.tsx`

**Interfaces:**
- Produces:
  ```ts
  // src/lib/types.ts
  export type Track = 'nontech' | 'tech';
  export type Lens = Track;
  export const CHAPTER_SLUGS = ['cloud', 'ec2', 's3', 'rds', 'scaling', 'az'] as const;
  export type ChapterSlug = (typeof CHAPTER_SLUGS)[number];
  // src/lib/progress.ts
  export const STORAGE_KEY = 'cloud-playground:v1';
  export interface Progress { track: Track | null; completed: ChapterSlug[] }
  export const DEFAULT_PROGRESS: Progress;            // { track: null, completed: [] }
  export function loadProgress(storage?: Storage | null): Progress;
  export function saveProgress(p: Progress, storage?: Storage | null): void;
  export function markCompleted(p: Progress, slug: ChapterSlug): Progress;
  // src/lib/ProgressProvider.tsx ('use client')
  export function ProgressProvider(props: { children: React.ReactNode; storage?: Storage | null }): JSX.Element;
  export function useProgress(): { progress: Progress; hydrated: boolean; setTrack(t: Track): void; complete(slug: ChapterSlug): void };
  ```

- [ ] **Step 1: Scaffold**
  In `cloud-playground/` (already holds `docs/`): `git init`, then `npx create-next-app@16.4.6 . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes` (check `npx create-next-app@16.4.6 --help` first and add the `--no-*` flag for any prompt these flags leave open, e.g. React Compiler, so it never waits for input in a non-TTY shell). If it refuses the non-empty folder, scaffold into a temp dir and move the files in. Pin react/react-dom 19.3.0, tailwindcss 4.3.3; add `motion@^14`. Dev deps: `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. Add scripts `"test": "vitest run"` and `"typecheck": "next typegen && tsc --noEmit"` (same as `jayce-portfolio`). Set `next.config.ts` per Global Constraints. `vitest.config.ts`: jsdom env, `@` alias to `src`, setup file importing `@testing-library/jest-dom/vitest` and stubbing `SVGElement.prototype.getBBox` (jsdom lacks it and motion may call it on SVG). Load the font with `next/font` including the `vietnamese` subset.

- [ ] **Step 2: Write failing tests** in `src/lib/progress.test.ts`, using an in-memory `Storage` fake:
  - `returns default when empty` → `loadProgress(fake)` equals `{ track: null, completed: [] }`
  - `round-trips` → save `{ track: 'tech', completed: ['scaling'] }`, load equals it
  - `corrupt JSON gives default` → `setItem(STORAGE_KEY, '{oops')` → default
  - `unknown values are dropped` → stored `{ track: 'admin', completed: ['scaling','xyz','scaling'] }` → `{ track: null, completed: ['scaling'] }`
  - `blocked storage never throws` → a storage whose `getItem`/`setItem` throw: `loadProgress` returns default, `saveProgress` does not throw; also `loadProgress(null)` returns default
  - `markCompleted is idempotent` → marking `'scaling'` twice yields `['scaling']`, input object not mutated

  And `ProgressProvider.test.tsx`: `hydrated` is false on first render and true after mount; `setTrack('tech')` updates `progress.track` and writes to storage.

- [ ] **Step 3: Run** `npx vitest run src/lib` → FAIL (modules missing).
- [ ] **Step 4: Implement** the three files. Provider loads from storage in `useEffect` (static export pre-renders with `DEFAULT_PROGRESS`, so reading storage during render would mismatch hydration).
- [ ] **Step 5: Run** `npx vitest run src/lib` → PASS. `npm run build` → succeeds and writes `out/`.
- [ ] **Step 6: Commit** `chore: scaffold app and add progress store` (include the spec and this plan).

---

### Task 2: Visual direction mockups (owner gate)

**Files:**
- Create: `design/mockups/direction-a.html`, `design/mockups/direction-b.html`

Throwaway static HTML with inline SVG and CSS, no build step. Each file shows: (1) the landing with the two doors, (2) the chapter 5 scene (clients → load balancer → 3 instances, one overloaded) in **both** skins side by side. Both use a dark background with glowing request paths (spec §5). They differ in the nontech illustration treatment:
- A: flat geometric, warm palette (bánh mì shop counter, kitchens as rounded blocks).
- B: isometric line-art, cooler palette with one warm accent.

- [ ] **Step 1:** Build both files; open each in the browser pane (`preview_start` with a `file://` URL) at 1280px and 375px and take screenshots.
- [ ] **Step 2:** Show the owner and ask which direction (or which mix). **Gate:** Task 5's final art waits for this answer. Tasks 3, 4, 6 do not.
- [ ] **Step 3:** Write the chosen colours as CSS variables in `src/app/globals.css` (`--bg`, `--surface`, `--text`, `--muted`, `--glow`, `--ok`, `--warn`, `--danger`, `--nontech-accent`, `--tech-accent`) and record the choice in spec §5 (one line).
- [ ] **Step 4: Commit** `design: add visual direction mockups and tokens`.

---

### Task 3: Scaling simulation engine

**Files:**
- Create: `src/sim/scaling/constants.ts`, `src/sim/scaling/types.ts`, `src/sim/scaling/engine.ts`
- Test: `src/sim/scaling/engine.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // constants.ts
  export const INSTANCE_CAPACITY_RPS = 20;
  export const TARGET_UTILIZATION = 0.6;
  export const SCALE_OUT_DETECTION_SEC = 60;   // metric must stay above target this long before the ASG launches
  export const BOOT_AND_HEALTHCHECK_SEC = 120; // launch + boot + pass the ALB health check before receiving requests
  export const SCALE_IN_DELAY_SEC = 300;  // utilization must stay low this long before removing one
  export const DRAIN_SEC = 30;
  export const MIN_INSTANCES = 1;
  export const MAX_INSTANCES = 6;
  export const MAX_TRAFFIC_RPS = 120;
  export const TIME_SCALE = 30;
  export const MAX_FRAME_SIM_SEC = 3;
  // types.ts
  export type InstanceStatus = 'pending' | 'healthy' | 'draining';
  export interface Instance { id: string; status: InstanceStatus; readyAt: number; drainEndsAt: number | null; launchedBy: 'user' | 'asg' }
  export interface FlowStats { servedRps: number; droppedRps: number; perInstanceLoad: Record<string, number> }
  export interface ScalingState {
    time: number; trafficRps: number; hasLoadBalancer: boolean; autoScaling: boolean;
    instances: Instance[]; highSince: number | null; lowSince: number | null; scaledOutOnce: boolean; nextId: number; flow: FlowStats;
  }
  // engine.ts — all pure, return new state, never mutate
  export function createInitialState(): ScalingState;   // time 0, traffic 10, one healthy 'i-1' (launchedBy 'user'), no LB, ASG off
  export function setTraffic(s: ScalingState, rps: number): ScalingState;     // clamp [0, MAX_TRAFFIC_RPS]
  export function placeLoadBalancer(s: ScalingState): ScalingState;
  export function addInstance(s: ScalingState): ScalingState;  // needs LB and < MAX_INSTANCES; new one is 'pending', readyAt = time + BOOT_AND_HEALTHCHECK_SEC
  export function setAutoScaling(s: ScalingState, on: boolean): ScalingState; // no-op without LB
  export function tick(s: ScalingState, dtSec: number): ScalingState;
  ```

**Rules the engine implements (and the tests' oracle):**
- No LB: all traffic hits `instances[0]`.
- With LB: traffic splits evenly across `healthy` instances only; `pending` and `draining` get 0. No healthy instance means everything is dropped.
- Per instance served = `min(load, INSTANCE_CAPACITY_RPS)`; the excess is dropped.
- `tick` order: advance `time`; promote `pending` → `healthy` when `time >= readyAt` (set `scaledOutOnce` if `launchedBy === 'asg'`); remove `draining` instances whose `drainEndsAt <= time`; apply the ASG step; recompute `flow`.
- ASG step (only when `autoScaling`): `desired = clamp(ceil(trafficRps / (INSTANCE_CAPACITY_RPS * TARGET_UTILIZATION)), MIN_INSTANCES, MAX_INSTANCES)`; `inService = healthy + pending`.
  - `desired > inService` → `lowSince = null`; set `highSince` if null; when `time - highSince >= SCALE_OUT_DETECTION_SEC`, launch `desired - inService` pending instances (`launchedBy: 'asg'`) and set `highSince = null`.
  - `desired < inService` → `highSince = null`; set `lowSince` if null; when `time - lowSince >= SCALE_IN_DELAY_SEC`, move the newest healthy instance to `draining` (`drainEndsAt = time + DRAIN_SEC`) and set `lowSince = time`. One at a time.
  - otherwise `highSince = null`, `lowSince = null`.
- **Every exported function returns a state with `flow` freshly recomputed** (including `createInitialState`, `setTraffic`, `placeLoadBalancer`, `addInstance`, `setAutoScaling`), so `flow` is always consistent with the state it sits in.
- Instance ids are `i-${nextId}`, increasing, never reused.

- [ ] **Step 1: Write failing tests** (expected numbers derived by hand from the rules above):
  - `single server serves up to capacity` → traffic 10: served 10, dropped 0; traffic 50: served 20, dropped 30
  - `cannot add an instance without a load balancer` → `addInstance(initial)` returns state with 1 instance
  - `load balancer splits evenly across healthy` → LB, add one, tick 120, traffic 50: each load 25, served 40, dropped 10
  - `pending instance gets no traffic until it passes health check` → add at t=0; after tick to 119 status `pending` and load 0; after tick to 120 `healthy`
  - `flow is fresh after setTraffic` → `setTraffic(initial, 50).flow` is served 20, dropped 30 with no tick
  - `auto scaling detects, launches, then waits for boot` → LB, ASG on, traffic 60 from t=0: at t=60 still 1 instance (`highSince` = 1), dropped 40; at t=61 5 instances (4 pending, readyAt 181), still dropped 40; at t=181 5 healthy, each load 12, dropped 0, `scaledOutOnce` true
  - `desired is capped at max` → LB, ASG on, traffic 120, tick to t=61: 6 instances
  - `scale-in waits and removes one at a time` → from 5 healthy at traffic 60 (time T), set traffic 10. `lowSince` becomes T+1 on the first 1 s step, so: at T+300 still 5 non-draining; at T+301 one `draining` (gets 0 load); at T+331 it is gone; at T+601 a second one is draining
  - `traffic recovery cancels scale-in` → set traffic 10, run 200 s, set traffic 60, run 200 s: none draining, `lowSince` null
  - `never below min` → LB placed, ASG on, traffic 0 for 3600 s: exactly 1 healthy instance
  - `auto scaling needs a load balancer in this sim` → `setAutoScaling(initial, true).autoScaling === false`
  - `traffic is clamped` → `setTraffic(s, 500).trafficRps === 120`, `setTraffic(s, -5).trafficRps === 0`
  - `inputs are not mutated` → deep-frozen input passes every function without throwing
- [ ] **Step 2: Run** `npx vitest run src/sim` → FAIL.
- [ ] **Step 3: Implement** `engine.ts` per the rules. `tick` with a large `dt` must process promotion and scale-in timing in steps of at most 1 s so events land at the right time.
- [ ] **Step 4: Run** `npx vitest run src/sim` → PASS.
- [ ] **Step 5: Commit** `feat(sim): add scaling simulation engine`.

---

### Task 4: Scene model and scaling layout

**Files:**
- Create: `src/scene/types.ts`, `src/sim/scaling/layout.ts`
- Test: `src/sim/scaling/layout.test.ts`

**Interfaces:**
- Consumes: `ScalingState`, `FlowStats`, `INSTANCE_CAPACITY_RPS` (Task 3).
- Produces:
  ```ts
  // src/scene/types.ts
  export type NodeKind = 'clients' | 'loadBalancer' | 'instance' | 'slot';
  export type NodeStatus = 'idle' | 'busy' | 'overloaded' | 'pending' | 'draining';
  export interface SceneNode { id: string; kind: NodeKind; x: number; y: number; status: NodeStatus; load: number; slotFor?: 'loadBalancer' | 'instance' }
  export interface SceneEdge { id: string; from: string; to: string; active: boolean }
  export interface SceneModel { width: 800; height: 500; nodes: SceneNode[]; edges: SceneEdge[] }
  // src/sim/scaling/layout.ts
  export type ScalingStep = 'single' | 'placeLb' | 'addInstance' | 'autoscale' | 'done';
  export const INSTANCE_GRID: ReadonlyArray<{ x: number; y: number }>; // [(560,250),(560,130),(560,370),(680,250),(680,130),(680,370)]
  export function layoutScaling(s: ScalingState, step: ScalingStep): SceneModel;
  ```

**Rules:** clients node `id 'clients'` at (80,250). LB `id 'lb'` at (300,250) once placed; during `placeLb` without LB, a slot `id 'slot-lb'` sits there. Instance *k* (array index) sits at `INSTANCE_GRID[k]`. During `addInstance` with an LB and fewer than 2 instances, a slot `id 'slot-instance'` sits at the next grid cell. Edges: no LB → `clients→i-1`; LB → `clients→lb` plus `lb→` each instance (`active` only for healthy). Status: pending/draining as-is; healthy → `overloaded` if load > capacity, `busy` if load > 0, else `idle`. `load` = `perInstanceLoad / INSTANCE_CAPACITY_RPS` (0..n).

- [ ] **Step 1: Write failing tests:**
  - `same input gives deep-equal output` (pure)
  - `existing instances keep their position when one is added` → positions of `i-1`,`i-2` unchanged after a third is added
  - `single step: clients wired straight to the server` → edges `[clients→i-1]`, no `lb` node
  - `placeLb step shows the lb slot until placed`
  - `overloaded status` → single server at traffic 50 → `i-1.status === 'overloaded'`, `load === 2.5`
  - `pending instance edge is inactive`
- [ ] **Step 2: Run** `npx vitest run src/sim/scaling/layout.test.ts` → FAIL.
- [ ] **Step 3: Implement** `layoutScaling`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(scene): add scene model and scaling layout`.

---

### Task 5: Scene renderer and the two skins

Blocked on Task 2's answer for final art; build with the chosen direction.

**Files:**
- Create: `src/scene/Scene.tsx`, `src/scene/RequestDots.tsx`, `src/scene/skins/tech.tsx`, `src/scene/skins/nontech.tsx`, `src/scene/skins/index.ts`
- Test: `src/scene/Scene.test.tsx`

**Interfaces:**
- Consumes: `SceneModel`, `SceneNode`, `FlowStats`, `Lens`.
- Produces:
  ```ts
  export interface Skin { name: Lens; renderNode(node: SceneNode): React.ReactNode; edgeClassName: string }
  export const skins: Record<Lens, Skin>;
  export function Scene(props: {
    model: SceneModel; lens: Lens; flow: FlowStats;
    selectedSlotKind?: 'loadBalancer' | 'instance' | null;
    onSlotActivate?(slotId: string): void;
    onBackgroundActivate?(): void;
  }): JSX.Element;
  ```

**Approach:** one `<svg viewBox="0 0 800 500">`. Each node is `<motion.g key={node.id} data-node-id={node.id} animate={{ x, y }}>` wrapping `<AnimatePresence><motion.g key={lens} data-skin={lens} …>{skin.renderNode(node)}</motion.g></AnimatePresence>`: the outer group is keyed by node id, so switching lens swaps only the inner art (cross-fade + scale) while position and identity persist. Slots render as dashed outlines that pulse when `selectedSlotKind` matches and are `role="button"` with an accessible label from props. Nontech art per the spec table (clients = customers queue, lb = doorman, instance = kitchen; pending = kitchen being set up, overloaded = kitchen on fire-red, draining = closing sign). Tech art = AWS-style service boxes labelled `ALB`, `EC2 i-N`. `RequestDots` animates dots along active edges, count ∝ `servedRps`, red falling dots ∝ `droppedRps`; with reduced motion it is not rendered and each instance shows a load bar instead.

- [ ] **Step 1: Write failing tests:**
  - `lens switch keeps node identity` → render with `lens='tech'`, rerender `lens='nontech'`: same set of `data-node-id` elements (same DOM nodes, checked by reference), and each contains an element with `data-skin="nontech"` (the entering art; do not wait for exit animations in jsdom)
  - `slot activation` → clicking the element with `data-node-id="slot-lb"` calls `onSlotActivate('slot-lb')`; clicking the svg background calls `onBackgroundActivate`
  - `reduced motion shows load bars instead of dots` → mock `useReducedMotion` to true: no `[data-testid="request-dots"]`, one `[data-testid="load-bar"]` per instance
- [ ] **Step 2: Run** `npx vitest run src/scene` → FAIL.
- [ ] **Step 3: Implement** renderer and skins.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(scene): add shared SVG scene with tech and nontech skins`.

---

### Task 6: Content model, chapter 5 copy, and chapter shell components

**Files:**
- Create: `src/content/types.ts`, `src/content/vi/chapters.ts`, `src/content/vi/scaling.ts`, `src/components/LensToggle.tsx`, `src/components/SpeedBadge.tsx`, `src/components/Quiz.tsx`, `src/components/ChapterShell.tsx`
- Test: `src/content/vi/content.test.ts`, `src/components/Quiz.test.tsx`, `src/components/LensToggle.test.tsx`

**Interfaces:**
- Consumes: `Lens`, `ChapterSlug`, `ScalingStep`.
- Produces:
  ```ts
  // src/content/types.ts
  export type PerLens<T> = Record<Lens, T>;
  export interface ChapterMeta { slug: ChapterSlug; order: number; title: PerLens<string>; available: boolean }
  export interface QuizQuestion { id: string; prompt: PerLens<string>; options: { id: string; label: PerLens<string> }[]; correctId: string; feedback: { correct: PerLens<string>; wrong: PerLens<string> } }
  export interface ScalingContent { hook: PerLens<string>; steps: PerLens<Record<ScalingStep, string>>; explanation: PerLens<string[]>; quiz: QuizQuestion[]; sources: string[]; ui: { toggleLabel: PerLens<string>; trafficLabel: PerLens<string>; autoScalingLabel: PerLens<string>; paletteLb: PerLens<string>; paletteInstance: PerLens<string>; success: PerLens<string>; next: string } }
  // src/content/vi/chapters.ts
  export const chapters: ChapterMeta[]; // all 6 in spec §4.2 order; only 'scaling' available
  // components
  export function LensToggle(p: { lens: Lens; onChange(l: Lens): void; label: string }): JSX.Element;   // role="switch", aria-checked = lens === 'tech'
  export function SpeedBadge(): JSX.Element;                                                           // text "⏩ ×30" from TIME_SCALE
  export function Quiz(p: { questions: QuizQuestion[]; lens: Lens; onAllCorrect(): void }): JSX.Element;
  export function ChapterShell(p: { hook: string; play: React.ReactNode; explanation: string[]; quiz: React.ReactNode; showAfterPlay: boolean }): JSX.Element;
  ```

**Copy rules for `scaling.ts`:** nontech = bánh mì shop story (customers, doorman, kitchens); tech = ALB, target group health checks, Auto Scaling group with a target tracking policy. Tech explanation must cover, in ≤3 paragraphs: the ALB sends requests only to healthy targets; target tracking adds/removes instances to keep a metric near a target; the ASG reacts only after the metric has stayed above target for a while, and a new instance must launch, boot and pass the ALB health check before it gets requests, so a sudden spike still drops some requests for a few minutes; scale-in is deliberately slower. Do not describe "instance warmup" as the time before an instance receives requests: in AWS warmup is how long before its metrics count toward scaling decisions. Leave it out or describe it that way. Two quiz questions: why requests still drop right after enabling Auto Scaling; what the load balancer does (distractor: "creates new servers"). Before committing, check each tech claim against and list in `sources`:
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html
- https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html

- [ ] **Step 1: Write failing tests:**
  - content: `explanation has at most 3 paragraphs per lens`; `every ScalingStep has copy in both lenses`; `chapters lists 6 slugs in spec order and only scaling is available`; `tech explanation covers health checks and boot time` → joined tech explanation matches `/health check/i` and `/phút/`; `sources lists the three AWS doc URLs`
  - Quiz: wrong option shows `feedback.wrong[lens]` and allows retry; answering all correctly calls `onAllCorrect` once
  - LensToggle: clicking calls `onChange` with the other lens; `aria-checked` reflects tech
- [ ] **Step 2: Run** `npx vitest run src/content src/components` → FAIL.
- [ ] **Step 3: Implement** content and components. Then reread every tech sentence against the three AWS pages and against the forbidden claims in Global Constraints (a test cannot reliably catch those in Vietnamese prose, e.g. "không tức thì" is correct). `ChapterShell` renders hook → play → (when `showAfterPlay`) explanation and quiz, revealed with a motion fade.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(content): add chapter 5 copy and chapter shell components`.

---

### Task 7: Chapter 5 interactive (sim loop, palette, step flow)

**Files:**
- Create: `src/lib/scheduler.ts`, `src/chapters/scaling/useScalingSim.ts`, `src/chapters/scaling/Palette.tsx`, `src/chapters/scaling/ScalingChapter.tsx`
- Test: `src/chapters/scaling/useScalingSim.test.ts`, `src/chapters/scaling/ScalingChapter.test.tsx`

**Interfaces:**
- Consumes: engine (Task 3), `layoutScaling` (Task 4), `Scene` (Task 5), content + shell components (Task 6), `useProgress` (Task 1).
- Produces:
  ```ts
  // src/lib/scheduler.ts
  export interface Scheduler { request(cb: (nowMs: number) => void): number; cancel(id: number): void }
  export const rafScheduler: Scheduler;
  export function createManualScheduler(): Scheduler & { advance(ms: number): void };
  // useScalingSim.ts
  export function useScalingSim(opts?: { scheduler?: Scheduler; paused?: boolean }): {
    state: ScalingState;
    setTraffic(rps: number): void; placeLoadBalancer(): void; addInstance(): void; setAutoScaling(on: boolean): void;
  };
  // ScalingChapter.tsx
  export function ScalingChapter(props: { initialLens: Lens; scheduler?: Scheduler }): JSX.Element;
  ```

**Step flow (`ScalingStep`):**
- `single` → user raises traffic until `flow.droppedRps > 0` → `placeLb`
- `placeLb` → LB placed → `addInstance`
- `addInstance` → second instance placed → `autoscale`
- `autoscale` → ASG switched on and `scaledOutOnce` → `done` (success banner, `ChapterShell.showAfterPlay` = true)
- Quiz `onAllCorrect` → `complete('scaling')`.

The palette offers only the item the current step needs. Tap-to-place: tapping a palette item selects it (`selectedSlotKind`), tapping the matching slot places it, tapping the background cancels. Motion `drag` on palette items is an enhancement for pointer devices; drop on a slot calls the same action. The sim loop pauses while `document.visibilityState === 'hidden'` and each frame advances `min(realDtSec * TIME_SCALE, MAX_FRAME_SIM_SEC)`. Lens is local state initialised from `initialLens`; toggling it never touches the sim.

- [ ] **Step 1: Write failing tests:**
  - hook (manual scheduler: `advance(ms)` moves its clock by `ms` and runs every callback requested so far with the new clock; the hook's first frame only sets the baseline): `advances sim time at TIME_SCALE` → `advance(0)`, `advance(100)`: `state.time === 3`; `clamps large frame gaps` → `advance(0)`, `advance(10000)`: `state.time === 3`; `pauses while hidden` → set `document.visibilityState` to `hidden`, `advance(0)`, `advance(100)`: `state.time === 0`
  - chapter: `tap-to-place` → reach `placeLb`, tap palette LB, tap `slot-lb` → node `lb` exists; `tap outside cancels` → select LB, tap background, tap where the slot was → no `lb` node; `cannot skip steps` → in `single`, no palette item is shown; `toggle mid-sim keeps sim state` → in `autoscale` with pending instances, flip LensToggle: same instance ids and same `readyAt` values; `completing quiz marks chapter done` → drive to `done`, answer both questions correctly → `useProgress().progress.completed` includes `'scaling'`
- [ ] **Step 2: Run** `npx vitest run src/chapters src/lib/scheduler` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(scaling): add playable chapter 5`.

---

### Task 8: Pages — landing, journey map, chapter route, header

**Files:**
- Create: `src/components/TrackPicker.tsx`, `src/components/JourneyMap.tsx`, `src/components/SiteHeader.tsx`, `src/app/journey/page.tsx`, `src/app/chapters/[slug]/page.tsx`
- Modify: `src/app/layout.tsx` (wrap in `ProgressProvider`, `lang="vi"`, header), `src/app/page.tsx`
- Test: `src/components/TrackPicker.test.tsx`, `src/components/JourneyMap.test.tsx`, `src/app/chapters/[slug]/page.test.tsx`

**Interfaces:**
- Consumes: `useProgress`, `chapters`, `ScalingChapter`.
- Produces: routes `/`, `/journey/`, `/chapters/scaling/`. `generateStaticParams()` in the chapter route returns `[{ slug: 'scaling' }]` (available chapters only).

Landing: two doors full-screen (`min-h-dvh`), choosing one plays a short transition then `router.push('/journey/')`. If a track is already saved, show a "continue" link to `/journey/` as well. Journey map: 6 stops in order; completed stops glow; unavailable stops show the "coming soon" label and are not links. Header: site name and a "change track" control on every page except the landing. The chapter route's client wrapper waits for `useProgress().hydrated` before mounting `ScalingChapter` (show a skeleton), because `ScalingChapter` reads `initialLens` only once and the saved track arrives after mount.

- [ ] **Step 1: Write failing tests:**
  - TrackPicker: clicking the tech door calls `setTrack('tech')` and `router.push('/journey/')` (mock `next/navigation`)
  - JourneyMap: renders 6 stops; with `completed: ['scaling']` the scaling stop has `data-state="done"`; `ec2` stop is not a link
  - chapter page: `generateStaticParams` returns only scaling; `chapter without track defaults to nontech` → with `track: null`, the LensToggle shows nontech and a link to `/` is present
- [ ] **Step 2: Run** `npx vitest run src/components src/app` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test` → all PASS.
- [ ] **Step 5: Commit** `feat(app): add landing, journey map and chapter route`.

---

### Task 9: Static build and in-browser verification

**Files:**
- Modify: `/Users/hoangnguyen/Personal/8.project-code/.claude/launch.json` (the session's working directory, where `preview_start` reads it; create the file if missing, keep any existing configs): add config `cloud-playground` running `npx serve cloud-playground/out -l 4310`, port 4310

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm test && npm run build` → all succeed; `out/chapters/scaling/index.html` exists.
- [ ] **Step 2:** `preview_start` `cloud-playground`. Enter through in-app navigation only (landing → door → journey → chapter 5). Play to `done`: drops appear in `single`, LB and instance placed by tap, ASG on, pending instances visibly take time, then `done`. Flip ⇄ while instances are pending: scene morphs, sim keeps going. Finish the quiz, return to the journey: scaling stop glows. Reload: progress kept. Check console has no errors.
- [ ] **Step 3:** `resize_window` mobile (375×812): whole flow works by tap only, no horizontal scroll, landing fills the screen.
- [ ] **Step 4:** Screenshots of landing, chapter in both lenses, and mobile to share with the owner.
- [ ] **Step 5:** Nothing to commit in the app repo (launch.json lives outside it).
