# Mahmoud's Corner website

A static site with three pages:

- **Home** opens with an animation: the truck pulls up, Mahmoud leans out of the window, his platter gets loaded, and the scene settles. Below it: who Mahmoud is.
- **Menu** lists everything on the truck's board and links to the delivery apps. His platter grows into its main picture when you go there.
- **Visit** ("Find the truck") has the hours, the corner on a map, the subway and catering.

## Run it

| | |
|---|---|
| `npm install` | once |
| `npm run dev` | work on it at http://localhost:4321 |
| `npm test` | camera, visit, link and menu rules (under a second) |
| `npm run build` then `npm run test:e2e` | real-browser checks, including every failure case below |
| `npm run stills` | redraw the fallback pictures, the parked truck, the logo, link-preview picture and favicon after changing the art, then build again |

`npm run build` writes the whole site to `dist/`. Any static host can serve it.

## Change the facts

Everything about the business is in `src/config/site.ts`. A value left `null` hides whatever depends on it.

- `address`: where the truck parks. Shown on every page and used for directions.
- `hours`: opening hours, on the 24-hour clock (`24` is midnight). They feed the visit page, both footers and what search engines read. The tests check that every day is covered once.
- `delivery`: the "Order on" tickets under the menu, best one for the truck first. Paste links without anything from the `?utm_…` or `rwg_token` part: those codes credit the order to whoever made the link. The tests refuse them. An empty list hides delivery everywhere.
- `story`: the few sentences about Mahmoud on the home page.
- `film`: the video beside the story, with its credit. It downloads only when someone presses play. To replace it, compress the new one into `src/assets/video/mahmoud.mp4` and save a frame of it as `src/assets/photos/film-still.webp`: `ffmpeg -i new.mp4 -map_metadata -1 -c:v libx264 -crf 31 -pix_fmt yuv420p -c:a aac -b:a 80k -movflags +faststart src/assets/video/mahmoud.mp4`
- `icon`, on delivery and profile links: which logo to show. The logos are in `src/assets/brands/`; `BrandIcon.astro` holds each company's colour.
- `profiles`: Instagram, Facebook and Yelp links in the footers. `social` holds the names as painted on the truck's door, which only the artwork uses.
- `phone`: orders and catering. `subway`: a line under the hours, and the station sign on the map.
- `menuPath`, `visitPath`: `null` removes the links to that page.

The map (`src/components/visit/CornerMap.astro`) is a drawing of this corner. If the truck moves, redraw or remove it.

### Menu and prices

Every item and price is in `src/config/menu.ts`, in cents (`1000` is $10). Change it there, run `npm test`, build and deploy. The names and prices match the photo of the board confirmed as current in December 2026.

## Publishing

Every push to `main` runs the quick checks and puts the site on GitHub Pages (`.github/workflows/pages.yml`). It needs Pages switched on once: Settings > Pages > Source: GitHub Actions. Until then the workflow skips itself. The browser checks do not run there, so run `npm run test:e2e` before pushing.

GitHub Pages serves the site from a folder (`/mahmouds-corner/`). Write links between pages with `at('/menu/')` from `src/config/url.ts`, never a bare `/menu/`; a test checks this. Elsewhere, set `SITE_URL` to the address when building, or link previews will have no picture.

GitHub does not allow Pages as the permanent home of an online business, so move to a regular host at launch.

## Who sees what

| Visitor | Gets |
|---|---|
| Opens or refreshes the site, or returns to a tab the phone had dropped | The full intro, about 7.6 seconds. No skip button; on a keyboard, Escape or Tab ends it |
| Comes back to the home page from another page | The finished scene at once. No animation code is downloaded |
| Phone set to reduce motion | The full intro too: the owner wants it to play whatever the phone's settings. The menu page's flags and the fade between pages still respect the setting |
| Slow device | Smoke, birds and dust are dropped. If it still cannot keep up, the intro ends early |
| Animation code fails to load | The finished scene |
| Page script never arrives, or JavaScript is off | A still picture with the name and buttons |

`/?intro=skip` goes straight to the finished scene and `/?intro=play` always plays it.
If it did not play on someone's phone, open `/?debug` there: the bar says why. Browsers may keep a page for 10 minutes, so someone who opened the site just before an update sees the old one until they refresh.

## See what is going on

- `/?debug` opens review controls: play, half speed, scrub, frame time and the last event.
- Every step fires an `mc:intro` event on `window` (`start`, `complete`, `skip`, `lite`, `error`, `rest`) and a matching `performance.mark`. Hook analytics onto that event to learn how many people finish, skip or fail.

## Where things are

- `src/intro/camera.ts`: framing for every screen size. `timeline.ts`: the animation. `boot.ts`: decides, plays, recovers.
- `src/intro/scenery.ts`: skyline, mural, wheels. Drawn at build time.
- `src/components/intro/`: street, truck, Mahmoud, platter. `src/styles/intro.css` holds the finished pose; the animation always ends on it.
- `src/pages/menu.astro` and `visit.astro`, with their parts in `src/components/menu/`, `visit/` and `page/` (shared header and footer) and styles in `src/styles/`. Neither page ships JavaScript.
- `tools/art/`: how the artwork was cut. Run in this order with Python, Pillow, NumPy, SciPy and OpenCV: `refine_logo.py`, `cut_man.py`, `cut_arms.py`, `cut_dish.py`, `cut_sauces.py`, `cut_cones.py`, `flatten_dish.py` (the menu's platter picture), `cut_owner.py` (Mahmoud's photo, from the collage; scaled but not retouched), `photos.py` (the food photos). The logo has no arms, so his were drawn onto it with Canva's image tool (`source/arms.png`); `cut_arms.py` keeps the hoodie, arms and hands, matches them to the logo's colours, and leaves the face untouched. `hd/` holds the enlarged originals (made with Real-ESRGAN's `x4plus-anime` model).
