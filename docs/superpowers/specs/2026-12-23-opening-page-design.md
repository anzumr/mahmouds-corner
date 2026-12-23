# Opening page: design

**Status:** approved by the owner on 2026-12-23 ("Build from this version", referring to rendition 1).

## Intent
The first screen of the Mahmoud's Corner site. The truck pulls up, Mahmoud leans out of the window with a platter, and the last frame *is* the home page. It should make a visitor hungry and tell them whose truck this is within seconds.

## Goals
- Same story, art and timing as rendition 1 (7.4 s, six beats plus the resting frame).
- Plays in full once per visitor. After that the finished page shows straight away, with a Replay control.
- Skippable at any time: a button, Escape, or simply tabbing to a link.
- Never a blank or broken page: no JavaScript, a failed download, or a slow phone all still end on the finished picture with working links.
- Ready to grow into menu and location pages.

## Non-goals
Menu page, ordering, CMS, analytics vendor, hosting. The intro emits events so analytics can be attached later.

## Constraints
- Total first-visit download under 900 KB.
- `prefers-reduced-motion` and Save-Data visitors get the finished page, not the animation.
- No unverified facts on the page. Public listings give four different addresses, so none is shown. A button appears only when it has somewhere to go.
- Works from 360 px phones to 1920 px desktops, portrait and landscape.

## Approaches considered
1. **Layered art + GSAP on a static Astro site (chosen).** Crisp at every size, small, every moment adjustable, search engines see real text, more pages are cheap to add.
2. **Pre-rendered video.** Simplest to play, but 3-8 MB, blurry or cropped on some screens, text baked in, and every tweak means a re-render.
3. **Canvas/WebGL (PixiJS).** Smoothest with hundreds of moving parts. This scene has about forty, so it adds weight and loses real text for no visible gain.

Astro over a plain Vite page or Next.js: the site is mostly content, so pages should ship as plain HTML and only the intro should carry JavaScript.

## How it fails, and what the visitor sees
| Condition | Result |
|---|---|
| JavaScript off | Still picture + links |
| Script fails or hangs for 5 s | Still picture + links |
| One image fails | Intro plays without it |
| Slow device (median frame > 40 ms) | Smoke, dust and turning spits switch off |
| Very slow (median frame > 90 ms) | Jumps to the finished page |
| Private mode / storage blocked | Intro plays every visit |

## Diagnosing problems
`#debug` on any URL opens the review bar (play, half speed, scrub, beat name) plus live frame time and mode. Every lifecycle step (`start`, `complete`, `skip`, `replay`, `slow`, `failed`) fires a `mc:intro` window event and a `performance.mark`.

## Left to the builder
File layout, test tooling, exact skip/replay placement.
