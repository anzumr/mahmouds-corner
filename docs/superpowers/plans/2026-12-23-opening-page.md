# Opening Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn rendition 1 into the production opening page.

**Architecture:** Static Astro page. Drawn scenery is generated at build time; the browser gets HTML, sprites and one small module. Pure logic (camera, visit mode, frame health, links) is separate from the GSAP timeline so it can be unit tested.

**Tech Stack:** Astro 7, TypeScript, GSAP 3.15, Vitest 5, @playwright/test 1.63.0 (pinned to the installed browser).

**Spec:** `docs/superpowers/specs/2026-12-23-opening-page-design.md`

## Global Constraints
- First-visit download < 900 KB. Failsafe at 5 s. Slow threshold 40 ms, very slow 90 ms (median of 30 frames).
- Copy: "Egyptian-style halal over rice, on the corner since 1983." Buttons: "See the menu", "Find the truck", "Skip intro", "Replay".
- No address or phone until the owner confirms one.

## Review Focus
- Storage throws (private mode): intro still plays. → Task 2 unit, Task 4 e2e
- Keyboard user tabs mid-intro: scene finishes and focus lands on a visible link. → Task 4
- A sprite 404s: intro still completes. → Task 4
- Tab hidden mid-intro: the gap is not counted as a slow frame. → Task 2
- Short landscape phone: hat, sign and platter all stay on screen. → Task 1

### Task 1: Camera (`src/intro/camera.ts`, `tests/unit/camera.test.ts`)
**Produces:** `type View = {w,h,textH}`; `cameraAt(s: number, v: View): Cam` (`{zoom,x,y,sx,sy}`, `s` 0 wide, 1 close, 2 resting); `project(c: Cam, wx, wy): [number, number]`; `isTall(v)`; `signOffset(v): {x,y}`
- [ ] Test: at `s=2`, hat top (1056,8), tray bottom (1128,622) and all sign corners are on screen, and the road line (y=809) is above the text, for 1920×1080, 1440×900, 1024×768, 820×1180, 720×800, 390×844, 360×640, 844×390
- [ ] Test: at `s=1`, the face (1056,150) and tray centre (1128,457) are on screen for the same sizes; `cameraAt` is continuous at `s=1`
- [ ] Fail → implement → pass

### Task 2: Visit mode, frame health, links (`src/intro/visit.ts`, `health.ts`, `src/config/site.ts`)
**Produces:** `decideMode({seen, reduced, saveData, force}): 'play'|'still'`; `FrameMonitor.sample(dt): 'ok'|'slow'|'very-slow'`; `actions(site): {label, href, primary}[]`
- [ ] Test: first visit plays; seen, reduced or saveData is still; `force` wins over seen but never over reduced
- [ ] Test: 30×16 ms ok; 30×50 ms slow; 30×120 ms very-slow; one 5000 ms gap ignored; no verdict before 30 frames
- [ ] Test: no menu → only "Find the truck", primary; with menu → menu first; address replaces the search text in the maps link
- [ ] Fail → implement → pass

### Task 3: Scene and timeline (`src/components/intro/*`, `src/intro/{scenery,timeline,idle,boot,debug}.ts`, `src/pages/index.astro`)
**Produces:** root attributes `data-intro="play|still|failed"` and `data-state="loading|playing|done"`; `mc:intro` events
- [ ] Port markup, CSS and timeline from the rendition; build-time scenery; inline head script picks the mode before first paint
- [ ] Skip, Replay, Escape, focus-to-finish; `#debug` bar loaded on demand
- [ ] Compare rendered beats with the approved storyboard

### Task 4: End-to-end checks (`tests/e2e/opening.spec.ts`)
- [ ] First visit plays then rests; second visit rests at once; skip; Escape; tab; reduced motion; script blocked; JS off; storage blocked; sprite 404; weight budget; no sideways scroll

### Task 5: Hand-over
- [ ] Still pictures, favicon, art tools, README; publish the build to the review page
