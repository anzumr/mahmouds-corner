# Mahmoud's Corner website

A static site with two pages. The home page opens with an animation: the truck pulls up, Mahmoud leans out of the window, his platter gets loaded, and the scene settles. The menu page lists everything on the truck's board; his platter grows into its main picture when you go there.

## Run it

| | |
|---|---|
| `npm install` | once |
| `npm run dev` | work on it at http://localhost:4321 |
| `npm test` | camera, visit, link and menu rules (under a second) |
| `npm run build` then `npm run test:e2e` | real-browser checks, including every failure case below |
| `npm run stills` | redraw the fallback pictures, link-preview picture and favicon after changing the art, then build again |

`npm run build` writes the whole site to `dist/`. Any static host can serve it.

## Change the facts

Everything about the business is in `src/config/site.ts`. A value left `null` hides whatever depends on it.

- `menuPath`: where "See the menu" goes. `null` removes the button.
- `address`: where the truck parks. Shown on both pages and used for directions. `null` falls back to a map search for the name.
- `phone`, `registeredAddress`, `social`: copied from the lettering on the truck.

### Menu and prices

Every item and price is in `src/config/menu.ts`, in cents (`1000` is $10). Change it there, run `npm test`, build and deploy. The names and prices match the photo of the board confirmed as current in December 2026.

Set `site` in `astro.config.mjs` to the real domain before launch, or link previews will have no picture.

## Who sees what

| Visitor | Gets |
|---|---|
| First visit | The full intro, about 7.6 seconds, with a Skip button (Escape works too) |
| Returning | The finished scene at once. No animation code is downloaded |
| Asks for reduced motion | The finished scene, nothing moving |
| Data saver on | The finished scene |
| Slow device | Smoke, birds and dust are dropped. If it still cannot keep up, the intro ends early |
| Animation code fails to load | The finished scene |
| Page script never arrives, or JavaScript is off | A still picture with the name and buttons |

To show everyone the intro again after a redesign, raise the number in `SEEN_KEY` (`src/intro/visit.ts`).
For testing, `/?intro=play` forces it and `/?intro=skip` skips it.

## See what is going on

- `/#debug` opens review controls: play, half speed, scrub, frame time and the last event.
- Every step fires an `mc:intro` event on `window` (`start`, `complete`, `skip`, `lite`, `error`, `rest`) and a matching `performance.mark`. Hook analytics onto that event to learn how many people finish, skip or fail.

## Where things are

- `src/intro/camera.ts`: framing for every screen size. `timeline.ts`: the animation. `boot.ts`: decides, plays, recovers.
- `src/intro/scenery.ts`: skyline, mural, wheels. Drawn at build time.
- `src/components/intro/`: street, truck, Mahmoud, platter. `src/styles/intro.css` holds the finished pose; the animation always ends on it.
- `src/pages/menu.astro`, `src/components/menu/`, `src/styles/menu.css`: the menu page. It ships no JavaScript.
- `tools/art/`: how the artwork was cut. Run in this order with Python, Pillow, NumPy, SciPy and OpenCV: `refine_logo.py`, `cut_man.py`, `cut_arms.py`, `cut_dish.py`, `cut_sauces.py`, `cut_cones.py`, `flatten_dish.py` (the menu's platter picture). The logo has no arms, so his were drawn onto it with Canva's image tool (`source/arms.png`); `cut_arms.py` keeps the hoodie, arms and hands, matches them to the logo's colours, and leaves the face untouched. `hd/` holds the enlarged originals (made with Real-ESRGAN's `x4plus-anime` model).
