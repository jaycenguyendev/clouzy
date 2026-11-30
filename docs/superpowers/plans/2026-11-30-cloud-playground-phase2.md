# Cloud Playground — Phase 2 Implementation Plan (chương 1, 2, 3, 4, 6 + màn tổng kết)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all six chapters playable in both lenses and add the summary screen, reusing the Phase 1 architecture (pure sim → pure layout → one SVG scene rendered through a lens skin).

**Architecture:** Task 1 extracts what chapter 5 proved into shared pieces: a generic sim loop hook, a lens-morph primitive, a chapter frame (toolbar, step text, success, quiz, next, sources) and a chapter registry. Each new chapter then adds `src/sim/<slug>/` (pure engine + layout, tested from rules written here) and `src/chapters/<slug>/` (UI + both skins + content). The summary screen reads only `progress.completed`.

**Tech Stack:** unchanged from Phase 1 (Next.js 16.4.6 static export, React 19.3, TypeScript strict, Tailwind 4.3.3, motion ^14, Vitest + Testing Library).

**Spec:** `docs/superpowers/specs/2026-11-30-cloud-playground-design.md` (§4.2–4.5 chapter table, interactions, summary). Phase 1 plan `docs/superpowers/plans/2026-11-30-cloud-playground-phase1.md` holds the patterns this plan reuses.

**Scope:** spec §8 steps 3–4. Phase 3 = deploy to S3 + CloudFront.

## Global Constraints

All Phase 1 Global Constraints still apply (versions, static export, no React Flow, lens never enters engine/layout, no Vietnamese literals outside `src/content`, `useReducedMotion` on every animation, tap alternative to every drag, `dvh` not `vh`, `next/font` with `vietnamese` subset, ≤3 explanation paragraphs per lens, comments only for non-obvious why). Plus:

- Commits: author `jaycenguyendev <81604518+jaycenguyendev@users.noreply.github.com>` (already set in repo config); **no** `Co-Authored-By` or any Claude attribution (owner's rule for personal repos).
- Every chapter layout supports `orientation: 'wide' | 'tall'`; the chapter switches to `tall` under `(max-width: 639px)` like chapter 5. At 375px there is no page-level horizontal scroll and no in-frame horizontal scroll.
- Every chapter's tech copy is checked sentence by sentence against the AWS pages listed in its task and those URLs go into its `sources`. If a listed URL no longer resolves, find the current AWS page for the same fact and use that.
- Quiz: the correct option must not be first in every question of a chapter (vary positions in content).
- Times shown in a simulation are sped up and labelled with `SpeedBadge` whenever the chapter uses the sim loop.
- Every chapter step that can stall must show a hint telling the learner what to do next (lesson from chapter 5's low-traffic bug).
- CSS motion (Tailwind `transition-*`, `animate-*`, hover translates) goes behind `motion-safe:` (Phase 1 deferred minor; do not repeat it in new code, and fix it in files Task 1 touches).
- Layout signatures are always `layoutX(state, step, orientation)` (step may be unused) to match `layoutScaling`.
- Shared files (`src/scene/types.ts`, `geometry.ts`, `src/chapters/registry.ts`, `src/content/vi/chapters.ts`) are edited only by Task 1 and by the controller after each UI task lands. Each chapter has its own content test file `src/content/vi/<slug>.test.ts`. Sim tasks (2, 4, 6, 8, 10) may run in parallel after Task 1; UI tasks run one at a time.
- Subagent briefs must say: no `Co-Authored-By`/Claude trailer. At each task-done, `git log --format=%B <range> | grep -ci claude` must print 0.

## Review Focus

1. **Lens toggled mid-simulation in every new chapter** (ch1 cost meter running, ch2 instance pending, ch6 zone down): same ids, same sim time, same counters after the toggle. → one `toggle mid-sim keeps state` test per chapter UI task.
2. **Learner follows the step copy literally and gets stuck** (the chapter 5 bug class): each chapter must reach `done` from the initial state by doing exactly what each step's copy says, and must show a hint when the current inputs cannot reach the step goal. → one `literal walkthrough reaches done` test per chapter UI task.
3. **Phone at 375px**: every chapter scene fits the frame in `tall` orientation with readable labels. → layout tests assert all nodes lie inside the tall frame; Task 13 browser check.
4. **Opening a chapter directly by URL before choosing a track, or after completing it**: renders in `nontech` with the choose-track link; completed chapters still playable. → Task 1 test `renders any registered chapter by slug`.
5. **Returning learner on the journey map / summary**: no flash of wrong lens or unlit stops before progress loads. → Task 1 test `journey waits for hydration`, Task 12 test `summary waits for hydration`.

---

## File Structure

```
src/lib/useSimLoop.ts                    generic rAF loop (extracted from useScalingSim)
src/scene/Morph.tsx                      lens-keyed morph wrapper (extracted from Scene)
src/components/ChapterFrame.tsx          toolbar + step text + hint + success + children
src/components/ChapterAfter.tsx          quiz + next link + sources (tech lens)
src/chapters/registry.ts                 slug -> chapter component
src/content/types.ts                     + BaseChapterContent<Step>
src/sim/cloud|ec2|s3|rds|az/             constants.ts, types.ts, engine.ts, layout.ts (+ tests)
src/chapters/cloud|ec2|s3|rds|az/        <Name>Chapter.tsx, skins.tsx (+ tests)
src/content/vi/cloud|ec2|s3|rds|az.ts    copy per chapter
src/app/summary/page.tsx, src/components/SummaryDiagram.tsx, src/content/vi/summary.ts
```

---

### Task 1: Shared chapter framework (refactor, chapter 5 stays green)

**Files:**
- Create: `src/lib/useSimLoop.ts`, `src/scene/Morph.tsx`, `src/components/ChapterFrame.tsx`, `src/components/ChapterAfter.tsx`, `src/chapters/registry.ts`
- Modify: `src/chapters/scaling/useScalingSim.ts`, `src/scene/Scene.tsx`, `src/chapters/scaling/ScalingChapter.tsx`, `src/content/types.ts`, `src/app/chapters/[slug]/ChapterView.tsx`, `src/app/chapters/[slug]/page.tsx`, `src/components/JourneyMap.tsx`
- Test: `src/lib/useSimLoop.test.ts`, `src/chapters/registry.test.tsx`, `src/components/JourneyMap.test.tsx`

**Interfaces:**
- Produces:
  ```ts
  // useSimLoop.ts
  export function useSimLoop<S>(init: () => S, tick: (s: S, dtSec: number) => S, opts?: { scheduler?: Scheduler; paused?: boolean }): [S, (update: (s: S) => S) => void];
  // same frame rules as Phase 1: first frame is baseline, dt = min(realDt * TIME_SCALE, MAX_FRAME_SIM_SEC), skipped while document hidden
  // Morph.tsx
  export function Morph(props: { id: string; x: number; y: number; lens: Lens; children: React.ReactNode; extra?: React.ReactNode }): JSX.Element; // outer motion.g keyed by id with data-node-id; inner AnimatePresence keyed by lens with data-skin
  // content/types.ts
  export interface BaseChapterContent<Step extends string> {
    hook: PerLens<string>; steps: PerLens<Record<Step, string>>; hints: PerLens<Partial<Record<Step, string>>>;
    explanation: PerLens<string[]>; quiz: QuizQuestion[]; sources: string[]; success: PerLens<string>;
  }
  // ChapterFrame.tsx
  export function ChapterFrame(p: { lens: Lens; onLensChange(l: Lens): void; stepText: string; hint?: string | null; success?: string | null; showSpeed?: boolean; children: React.ReactNode }): JSX.Element;
  // ChapterAfter.tsx
  export function ChapterAfter(p: { slug: ChapterSlug; lens: Lens; quiz: QuizQuestion[]; sources: string[] }): JSX.Element; // calls complete(slug) on all-correct, shows next link to /journey/ once completed
  // registry.ts
  export type ChapterComponent = React.ComponentType<{ initialLens: Lens; scheduler?: Scheduler }>;
  export const chapterRegistry: Partial<Record<ChapterSlug, ChapterComponent>>;
  // ChapterView takes { slug: ChapterSlug }
  ```

Also in this task (so later tasks never touch shared files):
- Toggle label moves to `siteContent.chapter.lensSwitch` (one constant name, "Kiểu kỹ thuật"). Hint box style = chapter 5's low-traffic hint.
- Add every Phase 2 `NodeKind` now with geometry extents: `'meter' | 'file' | 'bucket' | 'object' | 'database' | 'zone' | 'region'`; `SceneNode` gains optional `size?: string` and `label?: string`.
- `Scene` takes a `skins: Record<Lens, Skin>` prop (chapter 5 passes the current skins); slots become generic: `slotFor?: string`, and Scene takes `slotLabels: Record<string, string>` from the chapter's content for the current lens.
- Move `Palette` (+ `findSlotAt`, `createDragTapGuard`) to `src/components/Palette.tsx` with `kind: string`.
- Visible `focus-visible` ring on slots; `motion-safe:` on CSS motion in files touched here (ChapterView skeleton, LensToggle, TrackPicker, JourneyMap, ScalingChapter).
- Pre-register all six slugs in `chapterRegistry` and `chapters.ts` stays as-is (`available` flips are made by the controller after each UI task).
- Chapter 5 quiz: change option order so the correct answer is not first in both questions.
- Renaming references in existing tests (`ui.lowTrafficHint` → `hints.autoscale`, `ui.success` → `success`, toggle label → `siteContent.chapter.lensSwitch`) is allowed; no assertion may be removed or weakened. Move chapter 5 content tests to `src/content/vi/scaling.test.ts`.

- [ ] **Step 1: Write failing tests:**
  - useSimLoop: `advances at TIME_SCALE`, `clamps large frame gaps`, `pauses while hidden` (same numbers as Phase 1 hook tests: advance(0), advance(100) → +3 s; advance(10000) → +3 s; hidden → 0)
  - registry: `renders any registered chapter by slug` → `<ProgressProvider storage={null}><ChapterView slug="scaling" /></ProgressProvider>` shows chapter 5's hook in nontech and the choose-track link; `every available chapter is registered` → for each `chapters` entry with `available`, `chapterRegistry[slug]` is defined
  - JourneyMap: `journey waits for hydration` → with saved `{track:'tech', completed:['scaling']}`: `renderToString` of `<ProgressProvider><JourneyMap/></ProgressProvider>` (the HTML the static export ships; RTL `render` flushes effects so it cannot observe this) contains no `data-state="done"` and no chapter titles; a normal `render` then shows the scaling stop `done` with the tech title
- [ ] **Step 2: Run** `npx vitest run src/lib src/chapters src/components` → new tests FAIL for missing modules (existing tests may fail only from the allowed reference renames until Step 3).
- [ ] **Step 3: Implement.** Refactor `useScalingSim` onto `useSimLoop`, `Scene` onto `Morph`, `ScalingChapter` onto `ChapterFrame` + `ChapterAfter` (`ScalingContent` extends `BaseChapterContent<ScalingStep>`; its `lowTrafficHint` becomes `hints.autoscale`). `page.tsx` passes `slug` to `ChapterView`; `ChapterView` picks `chapterRegistry[slug]`.
- [ ] **Step 4: Run** `npm test && npm run typecheck && npm run lint` → all pass (84 existing + new).
- [ ] **Step 5: Commit** `refactor: extract shared chapter framework`.

---

### Task 2: Chapter 1 engine — own kitchen vs rented kitchen

**Files:** Create `src/sim/cloud/{constants,types,engine,layout}.ts`; Test `src/sim/cloud/engine.test.ts`, `layout.test.ts`

**Interfaces:**
```ts
// constants.ts
export const ONPREM_CAPACITY = 50;      // bought up front for an expected peak
export const MAX_DEMAND = 100;
export const CLOUD_ADJUST_SEC = 60;     // rented capacity follows demand after a delay, never instantly
export const ONPREM_UNIT_PRICE = 1;     // per capacity unit per sim second, paid on everything owned
export const CLOUD_UNIT_PRICE = 1.3;    // per unit actually provisioned; higher unit price for flexibility
export const LOW_DEMAND = 15; export const HIGH_DEMAND = 70;
// types.ts
export interface SideFlow { capacity: number; served: number; dropped: number; idle: number }
export interface CloudCompareState { time: number; demand: number; cloudCapacity: number; adjustSince: number | null; onprem: SideFlow; cloud: SideFlow; cost: { onprem: number; cloud: number }; seenLow: boolean; seenHigh: boolean }
// engine.ts
export function createInitialState(): CloudCompareState;               // demand 30, cloudCapacity 30, costs 0
export function setDemand(s: CloudCompareState, d: number): CloudCompareState; // clamp [0, MAX_DEMAND]; seenLow if ≤ LOW_DEMAND, seenHigh if ≥ HIGH_DEMAND; fresh flows
export function tick(s: CloudCompareState, dtSec: number): CloudCompareState;  // 1 s sub-steps
// layout.ts
export function layoutCloud(s: CloudCompareState, step: string, orientation: Orientation): SceneModel; // two panels side by side (wide) or stacked (tall); per panel: 'clients' node, 'kitchen' node(s) sized by capacity, 'meter' node
```
**Rules:** `setDemand` sets `adjustSince = time` only when it is null and capacity ≠ demand (so dragging the slider does not keep restarting the timer); tick nulls it when capacity = demand. Side flow: `served = min(demand, capacity)`, `dropped = max(0, demand − capacity)`, `idle = max(0, capacity − demand)`; on-prem capacity is always `ONPREM_CAPACITY`. Cloud (in tick): when `cloudCapacity ≠ demand`, set `adjustSince` if null; when `time − adjustSince ≥ CLOUD_ADJUST_SEC`, `cloudCapacity = demand`, `adjustSince = null`; when equal, `adjustSince = null`. Cost per step: `onprem += ONPREM_CAPACITY × ONPREM_UNIT_PRICE × dt`; `cloud += cloudCapacity × CLOUD_UNIT_PRICE × dt`. Every exported function returns fresh flows. Uses `'meter'` and `'instance'` kinds (added in Task 1).

- [ ] **Step 1: Write failing tests:**
  - `on-prem drops above its capacity` → setDemand 80: onprem served 50, dropped 30, idle 0
  - `on-prem wastes capacity when quiet` → setDemand 10: onprem idle 40
  - `cloud follows demand after a delay` → setDemand 80 at t=0: cloud dropped 50 at t=59, dropped 0 and capacity 80 at t=60
  - `dragging does not restart the timer` → setDemand 60 at t=0, tick 30, setDemand 80, tick 30 → capacity 80 at t=60
  - `costs accrue per second` → at demand 30 for 10 s: onprem 500, cloud 390
  - `cloud is not always cheaper` → setDemand 50, tick 60 (cloud catches up), then 10 s more: onprem cost delta 500, cloud delta 650
  - `seen flags` → setDemand 10 → seenLow; setDemand 75 → seenHigh; both persist after setDemand 30
  - `demand is clamped`, `inputs are not mutated`
  - layout: `same nodes in both orientations`, `tall layout fits the frame` (all nodes within width/height), `wide is two columns, tall is two rows`
- [ ] **Step 2: Run** `npx vitest run src/sim/cloud` → FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat(sim): add chapter 1 cloud comparison engine`.

---

### Task 3: Chapter 1 UI, skins and copy

**Files:** Create `src/chapters/cloud/CloudChapter.tsx`, `src/chapters/cloud/skins.tsx`, `src/content/vi/cloud.ts`; Test `src/chapters/cloud/CloudChapter.test.tsx`, `src/content/vi/cloud.test.ts`. (Controller then sets `cloud.available = true` and registers the component.)

**Steps (CloudStep):** `'quiet' → 'busy' → 'done'`: `quiet` = "kéo lượng khách xuống thấp (15 trở xuống)" → advance when seenLow; `busy` = "kéo lên cao (70 trở lên)" → advance when seenHigh **and** demand ≥ HIGH_DEMAND and cloud capacity has caught up (`adjustSince === null`) → `done`. Steps derive from flags each render, so reaching both flags quickly still lands on the right step; if seenHigh happened during `quiet`, `busy` still waits for the catch-up. Hints: `busy` with demand between 50 and 70 → "kéo cao hơn nữa".

UI: one scene with two panels (left "Tự xây bếp" / "On-premises", right "Thuê bếp" / "Cloud"), each kitchen sized by capacity (on-prem fixed, cloud grows/shrinks with a visible delay), dots and drops per side, idle capacity shown greyed, and two running cost meters under the scene with a "chi phí tương đối" label (no currency).

**Copy rules (tech):** cloud = trả theo mức dùng (pay-as-you-go), đổi chi phí đầu tư trả trước thành chi phí biến đổi, không phải đoán trước công suất (stop guessing capacity). Must not claim cloud is always cheaper (mention steady full load can favour owning, matching the `cloud is not always cheaper` rule) and must not claim capacity appears instantly. Nontech = own kitchen vs rented kitchen. Sources:
- https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html

- [ ] **Step 1: Write failing tests:** `literal walkthrough reaches done` (follow quiet → busy copy values, run sim past CLOUD_ADJUST_SEC, success shows), `hint when demand not high enough`, `toggle mid-sim keeps state` (same sim time and cost meter values before/after), `completing quiz marks cloud done`; content: `≤3 paragraphs`, `every step has copy`, `tech copy does not call cloud always cheaper` (no `/luôn rẻ hơn/`), `sources listed`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** `npm test && npm run typecheck && npm run lint` → PASS.
- [ ] **Step 5: Commit** `feat(cloud): add playable chapter 1`.

---

### Task 4: Chapter 2 engine — launch an instance

**Files:** Create `src/sim/ec2/{constants,types,engine,layout}.ts`; Test `engine.test.ts`, `layout.test.ts`

**Interfaces:**
```ts
export type InstanceType = 'm5.large' | 'm5.xlarge' | 'm5.2xlarge';
export const INSTANCE_SPECS: Record<InstanceType, { vcpu: number; memoryGiB: number; capacityRps: number; relativePrice: number }> =
  { 'm5.large': { vcpu: 2, memoryGiB: 8, capacityRps: 15, relativePrice: 1 },
    'm5.xlarge': { vcpu: 4, memoryGiB: 16, capacityRps: 30, relativePrice: 2 },
    'm5.2xlarge': { vcpu: 8, memoryGiB: 32, capacityRps: 60, relativePrice: 4 } };
export const LAUNCH_SEC = 60; export const STOP_SEC = 30; export const GOAL_RPS = 25; export const MAX_TRAFFIC_RPS = 80;
export type Ec2Status = 'none' | 'pending' | 'running' | 'stopping' | 'stopped';
export interface Ec2State { time: number; type: InstanceType; status: Ec2Status; readyAt: number | null; stoppedAt: number | null; trafficRps: number; flow: { served: number; dropped: number }; cost: number; notice: 'stopFirst' | null }
export function createInitialState(): Ec2State;   // type 'm5.large', status 'none', traffic 10
export function selectType(s, t): Ec2State;       // allowed in 'none' | 'stopped'; otherwise notice 'stopFirst', type unchanged
export function launch(s): Ec2State;              // 'none' → 'pending', readyAt = time + LAUNCH_SEC
export function stop(s): Ec2State;                // 'running' → 'stopping', stoppedAt = time + STOP_SEC
export function start(s): Ec2State;               // 'stopped' → 'pending', readyAt = time + LAUNCH_SEC
export function setTraffic(s, rps): Ec2State;     // clamp [0, MAX_TRAFFIC_RPS]
export function tick(s, dt): Ec2State;            // promote pending/stopping; cost += relativePrice × dt only while 'running'
export function goalMet(s): boolean;              // running && traffic ≥ GOAL_RPS && dropped 0
export function layoutEc2(s, step, orientation): SceneModel; // clients → one instance node whose art scales with size
```
Flow: running → `served = min(traffic, capacity)`; any other status → `served 0, dropped = traffic`. Any successful action clears `notice`.

- [ ] **Step 1: Write failing tests:** `pending until launch finishes` (launch at 0: pending at 59, running at 60); `nothing is served before running`; `large drops at goal traffic` (running large, traffic 25 → served 15, dropped 10); `cannot change type while running` (notice 'stopFirst', type unchanged); `stop, change, start` (stop at t → stopped at t+30 → selectType xlarge ok → start → running at +60 → traffic 25 served 25, goalMet); `billing only while running` (pending 60 s then running 10 s on large → cost 10); `price doubles per size` (2xlarge running 10 s → cost 40); `traffic clamped`, `not mutated`; layout: `tall layout fits the frame`, `instance art size follows type` (node.size).
- [ ] **Step 2–4:** run FAIL → implement → run PASS.
- [ ] **Step 5: Commit** `feat(sim): add chapter 2 EC2 launch engine`.

---

### Task 5: Chapter 2 UI, skins and copy

**Files:** Create `src/chapters/ec2/Ec2Chapter.tsx`, `skins.tsx`, `src/content/vi/ec2.ts`; Test `Ec2Chapter.test.tsx`, content tests.

**Steps (Ec2Step):** `'choose' → 'launch' → 'traffic' → 'resize' → 'done'`. Start with `m5.large` selected; copy asks to Launch; then raise traffic to 25+; large overloads → copy asks to Stop, pick a bigger size, Start; `done` when `goalMet`. If the learner picks `m5.2xlarge`, success copy adds that it works but costs twice `m5.xlarge`. Hints: `resize` when `notice === 'stopFirst'` ("phải dừng instance trước khi đổi cỡ"); `traffic` when traffic < GOAL_RPS.

UI: size picker cards (vCPU, GiB, "giá tương đối ×1/×2/×4"), Launch / Stop / Start buttons enabled per status, status badge (`pending`/`running`/`stopping`/`stopped` in tech; "đang dọn bếp…/đang nấu/…" in nontech), traffic slider, cost meter, link to the On-Demand pricing page.

**Copy rules (tech):** instance = virtual server; type = family + size; within one family each size step doubles vCPU and memory and roughly doubles On-Demand price; launch goes `pending → running` and billing starts at `running`; changing the type of an EBS-backed instance requires stopping it first. Prices are relative, not quoted. Sources (verify each resolves):
- https://docs.aws.amazon.com/ec2/latest/instancetypes/instance-type-names.html
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-resize.html
- https://aws.amazon.com/ec2/pricing/on-demand/

- [ ] **Step 1: Write failing tests:** `literal walkthrough reaches done` (launch → traffic 25 → stop → xlarge → start → done), `hint when changing size while running`, `toggle mid-sim keeps state` (pending instance: same readyAt-derived remaining time via a `data-sim-time` + status attribute), `completing quiz marks ec2 done`; content tests as Task 3 plus `tech copy says resizing needs a stop`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(ec2): add playable chapter 2`.

---

### Task 6: Chapter 3 engine — S3 bucket

**Files:** Create `src/sim/s3/{types,engine,layout}.ts`; Test `engine.test.ts`, `layout.test.ts`

**Interfaces:**
```ts
export interface S3File { id: string; key: string; sizeKb: number }  // catalog lives in content (keys like 'anh/banh-mi.jpg', 'video/quang-cao.mp4', 'menu.pdf', and 'anh/banh-mi.jpg' again as a newer version)
export interface S3Object { key: string; fileId: string; version: number }
export interface S3State { objects: Record<string, S3Object>; lastPut: { key: string; replaced: boolean } | null; lastGet: { key: string; found: boolean } | null; retrievedOnce: boolean }
export function createInitialState(): S3State;
export function putObject(s, file: S3File): S3State;   // same key overwrites (version + 1, replaced true)
export function getObject(s, key: string): S3State;    // found if key exists; retrievedOnce on first found
export function objectCount(s): number;
export const BUCKET = 'quan-banh-mi-cua-ban'; export const REGION = 'ap-southeast-1';
export function objectUrl(key: string): string;        // `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`
export function layoutS3(s, files: S3File[], step, orientation): SceneModel; // 'file' nodes in a tray, 'bucket' node, 'object' nodes in a grid inside it
```
Uses `'file' | 'bucket' | 'object'` (added in Task 1). Keys are stored flat: `'anh/banh-mi.jpg'` creates exactly one object, no folder object.

- [ ] **Step 1: Write failing tests:** `put stores by key`, `slash in key does not create folders` (one object), `same key overwrites` (count stays 1, version 2, replaced true), `get existing key`, `get missing key` (found false, retrievedOnce false), `objectUrl uses virtual-hosted style`, `not mutated`; layout `tall fits frame`, `objects keep position when another is added`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(sim): add chapter 3 S3 engine`.

---

### Task 7: Chapter 3 UI, skins and copy

**Files:** Create `src/chapters/s3/S3Chapter.tsx`, `skins.tsx`, `src/content/vi/s3.ts`; Tests.

**Steps (S3Step):** `'upload' → 'retrieve' → 'done'`: upload at least 2 files (drag a file onto the bucket slot, or tap file then tap bucket — reuse Palette's `findSlotAt` / tap guard); each upload adds a "vé" card showing key and URL; `retrieve` = tap a ticket → object flies back out; `done` after first successful get. Uploading the newer `banh-mi.jpg` shows the overwrite (same ticket, version badge). Hint on `upload` when only 1 object.

**Copy rules (tech):** S3 stores objects in buckets; an object is found by its key; "/" in a key is part of the name (the console only shows it like folders); writing the same key replaces the object when versioning is off; designed for 99.999999999% durability; total storage and object count are practically unlimited (if a max object size is mentioned, take the figure from the fetched AWS page, not from this plan); objects are private by default — the URL works only with permission. Must not say the URL is public by default, or say "unlimited" without "gần như"/"thực tế". Nontech = kho gửi đồ, gửi đồ nhận vé, vé ghi đúng tên món đồ. Sources:
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html
- https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html

- [ ] **Step 1: Write failing tests:** `literal walkthrough reaches done` (tap-to-place two files, tap a ticket), `hint after one upload`, `overwrite keeps one ticket`, `toggle mid-flow keeps objects`, `completing quiz marks s3 done`; content: `tech copy says objects are private by default`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(s3): add playable chapter 3`.

---

### Task 8: Chapter 4 engine — data off the server

**Files:** Create `src/sim/rds/{types,engine,layout}.ts`; Tests.

**Interfaces:**
```ts
export interface AppServer { id: string; localOrders: string[] }
export interface RdsState {
  servers: [AppServer, AppServer]; mode: 'local' | 'database'; database: string[]; nextOrder: number; nextServer: number;
  lastLookup: { serverId: string; orderId: string; found: boolean } | null;
  seen: { missOnOtherServer: boolean; lostOnReplace: boolean; foundOnOtherServer: boolean; keptOnReplace: boolean };
}
export function createInitialState(): RdsState;              // servers A, B empty, mode 'local'
export function placeOrder(s, serverId): RdsState;           // order `don-${n}` → that server's localOrders (local) or database
export function lookupLatest(s, serverId): RdsState;         // looks for the most recent order placed anywhere (global `don-${nextOrder-1}`), found if visible from that server
export function replaceServer(s, serverId): RdsState;        // terminate + new server `A2`, `B2`…, empty local data
export function moveToDatabase(s): RdsState;                 // mode 'database', all local orders move into database
export function layoutRds(s, step, orientation): SceneModel;       // clients → 2 servers → (slot | 'database' node)
```
Seen flags: `missOnOtherServer` when local lookup fails on a server other than the one that took the order; `lostOnReplace` when the server holding the latest order is replaced in local mode; `foundOnOtherServer` / `keptOnReplace` are the same situations in database mode, succeeding. Uses `'database'` (added in Task 1).

- [ ] **Step 1: Write failing tests:** `local orders are invisible to the other server`, `replacing a server loses its local orders`, `database orders are visible everywhere`, `replacing a server keeps database orders`, `moving to database migrates existing orders`, `server ids never repeat`, `not mutated`; layout `tall fits frame`, `database slot only before move`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(sim): add chapter 4 database engine`.

---

### Task 9: Chapter 4 UI, skins and copy

**Files:** Create `src/chapters/rds/RdsChapter.tsx`, `skins.tsx`, `src/content/vi/rds.ts`; Tests.

**Steps (RdsStep):** `'local' → 'placeDb' → 'shared' → 'done'`. `local`: buttons "Đặt món ở bếp A", "Tra đơn ở bếp B", "Thay bếp A"; step completes when both `missOnOtherServer` and `lostOnReplace` are seen. `placeDb`: drag/tap the database into its slot. `shared`: repeat; `done` when `foundOnOtherServer` and `keptOnReplace`. Hints name the next button to press.

**Copy rules (tech):** data written only to the instance is lost when the instance is replaced — the root EBS volume is deleted on termination by default and instance store data does not survive stop/terminate; app servers should be stateless so Auto Scaling can add/replace them; several servers share one database; RDS is a managed relational database that handles automated backups, patching and optional Multi-AZ with a standby and automatic failover. Must not say all EC2 data disappears on every stop. Sources:
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html
- https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html (or the current "terminate instance" page covering DeleteOnTermination)

- [ ] **Step 1: Write failing tests:** `literal walkthrough reaches done`, `hint names the next action`, `toggle mid-flow keeps orders`, `completing quiz marks rds done`; content `tech copy does not say every stop loses data`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(rds): add playable chapter 4`.

---

### Task 10: Chapter 6 engine — Availability Zones

**Files:** Create `src/sim/az/{constants,types,engine,layout}.ts`; Tests.

**Interfaces:**
```ts
export type ZoneId = 'a' | 'b' | 'c';
export const INSTANCE_CAPACITY_RPS = 20; export const TRAFFIC_RPS = 30;
export interface AzInstance { id: string; zone: ZoneId }
export interface AzState { zonesUp: Record<ZoneId, boolean>; instances: AzInstance[]; flow: { served: number; dropped: number }; seen: { outage: boolean; survived: boolean } }
export function createInitialState(): AzState;            // i-1, i-2 both in 'a'; all zones up
export function moveInstance(s, id, zone): AzState;      // allowed into a down zone; the instance is simply unhealthy until the zone is restored
export function failZone(s, zone): AzState;               // sets seen.outage if served becomes 0; seen.survived if served > 0 and instances span ≥ 2 zones
export function restoreZone(s, zone): AzState;
export function zonesUsed(s): number;
export function layoutAz(s, step, orientation): SceneModel; // region frame, 3 zone frames ('zone' nodes), instances inside their zone, LB above, slots per zone
```
Flow: healthy = instances in up zones; `served = min(TRAFFIC_RPS, healthy × INSTANCE_CAPACITY_RPS)`, `dropped = TRAFFIC_RPS − served`. Uses `'zone' | 'region'` (added in Task 1).

- [ ] **Step 1: Write failing tests:** `all in one zone: zone failure is an outage` (served 0, dropped 30, seen.outage), `spread: zone failure keeps serving` (i-2 moved to b, fail a → served 20, dropped 10, seen.survived), `restore brings capacity back`, `failing an empty zone changes nothing`, `not mutated`; layout `tall fits frame`, `instances sit inside their zone frame`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(sim): add chapter 6 availability zone engine`.

---

### Task 11: Chapter 6 UI, skins, Region intro and copy

**Files:** Create `src/chapters/az/AzChapter.tsx`, `skins.tsx`, `RegionMap.tsx`, `src/content/vi/az.ts`; Tests.

**Steps (AzStep):** `'concentrated' → 'spread' → 'failAgain' → 'region' → 'done'`. `concentrated`: "bấm Sập AZ-a" → outage seen; then a "Khôi phục AZ-a" button (`restoreZone`) must be pressed before `spread`. `spread`: move one instance to AZ-b (tap/drag into the AZ-b slot). `failAgain`: fail AZ-a again → survived; note capacity dropped (served 20 of 30) and that Auto Scaling would launch replacements in the surviving zone. `region`: a static world map with a few Region dots (e.g. Singapore ap-southeast-1, Tokyo ap-northeast-1, Frankfurt eu-central-1, N. Virginia us-east-1) and the line that moving traffic between Regions is something you set up yourself (e.g. Route 53), not automatic; a "Đã hiểu" button → `done`.

**Copy rules (tech):** a Region is a separate geographic area with multiple isolated AZs; an AZ is one or more discrete data centers with redundant power and networking (never "one data center"); ELB sends traffic to healthy targets in its enabled AZs; spreading across AZs keeps the app up when one AZ fails; cross-Region failover is not automatic. Nontech = several kitchens in different buildings in one city; another city is a much bigger move. Sources:
- https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html
- https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html
- https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-availability-zone-balanced.html (or the current page on ASG AZ rebalancing)

- [ ] **Step 1: Write failing tests:** `literal walkthrough reaches done`, `hint when instances are still in one zone`, `toggle with a zone down keeps state`, `completing quiz marks az done`; content `tech copy never calls an AZ a single data center` (no `/một data center duy nhất|một trung tâm dữ liệu duy nhất/`), `tech copy says cross-Region failover is not automatic`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(az): add playable chapter 6`.

---

### Task 12: Summary screen

**Files:** Create `src/app/summary/page.tsx`, `src/components/SummaryDiagram.tsx`, `src/content/vi/summary.ts`; Modify `src/components/JourneyMap.tsx` (link to `/summary/` under the map; emphasised once all 6 are done), `src/components/SiteHeader.tsx` if needed; Tests `src/components/SummaryDiagram.test.tsx`.

One fixed architecture diagram in both skins (lens = saved track, with the same switch): Region frame (cloud), two AZ frames (az), Users → ALB (scaling) → Auto Scaling group of EC2 instances across both AZs (ec2 + scaling) → RDS primary/standby (rds), S3 bucket for files (s3). Each part has `data-chapter` and is lit when that chapter is completed, dimmed otherwise. Footer line from content: until Phase 3 ships use the future-tense line "Trang này sẽ được chạy trên S3 + CloudFront"; Phase 3 switches it to present tense.

- [ ] **Step 1: Write failing tests:** `summary waits for hydration` (renderToString, as in Task 1), `lights only completed chapters` (completed ['s3','rds'] → those parts `data-lit="true"`, others false), `all done shows the congratulation line`, `journey links to the summary`.
- [ ] **Step 2–4.** **Step 5: Commit** `feat(app): add summary screen`.

---

### Task 13: Build and browser verification

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm test && npm run build` → all pass; `out/chapters/{cloud,ec2,s3,rds,scaling,az}/index.html` and `out/summary/index.html` exist.
- [ ] **Step 2:** Serve `out/` (launch config `cloud-playground`) and, entering by in-app navigation only, play each chapter to `done` in one lens and flip ⇄ mid-play once per chapter; check console for errors. At 375×812 check every chapter fits without horizontal scroll (`scrollWidth === clientWidth`) and labels are readable. Finish all six and open the summary. Ask the owner before driving the preview pane if they may be using it.
- [ ] **Step 3:** Screenshots of each chapter (both lenses for at least two chapters) and the summary for the owner.
