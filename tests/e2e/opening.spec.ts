import { devices, expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { actions, site } from '../../src/config/site';

type Log = { name: string; at: number; detail?: string };
/** Records every mc:intro event from the very first moment. */
const listen = (page: Page) => page.addInitScript(() => { const w = window as any; w.__log = []; addEventListener('mc:intro', e => w.__log.push((e as CustomEvent).detail)); });
const events = (page: Page) => page.evaluate(() => (window as any).__log as Log[]);
const state = (page: Page, s: string, timeout = 15_000) => expect(page.locator('html')).toHaveAttribute('data-state', s, { timeout });
const usable = async (page: Page) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Mahmoud’s Corner/);
  for (const a of actions(site)) await expect(page.getByRole('link', { name: a.label })).toBeInViewport({ ratio: 1 });
  expect(await page.locator('.cta > *').evaluateAll(e => e.every(x => getComputedStyle(x).opacity === '1'))).toBe(true);
};
test.beforeEach(({ page }) => listen(page));

test('plays to the end', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await state(page, 'done');
  const names = (await events(page)).map(e => e.name);
  expect(names[0]).toBe('start'); expect(names).not.toContain('error'); expect(names.at(-1)).toMatch(/complete|skip/); await usable(page);
});
test('plays again every time the site is opened or refreshed', async ({ page }) => {
  const played = async () => { await state(page, 'playing', 4000); await page.keyboard.press('Escape'); await state(page, 'done', 1000); };
  await page.goto('/'); await played(); await page.goto('about:blank'); await page.goto('/'); await played(); await page.reload(); await played();
});
test('coming back from another page: the finished scene at once, and no animation code', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000);
  await page.getByRole('link', { name: 'See the menu' }).click(); await page.waitForURL('**/menu/');
  const files: string[] = []; page.on('request', r => files.push(r.url())); await page.locator('.home').click(); await state(page, 'done', 3000); await usable(page);
  expect((await events(page)).map(e => [e.name, e.detail])).toEqual([['rest', 'back from another page']]); expect(files.filter(f => /timeline/.test(f))).toEqual([]);
});
test('a tab the phone dropped and reopens later plays again: it looks like the back button, but nobody came from another page', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000);
  await page.goto('data:text/html,elsewhere'); await page.goBack();
  expect(await page.evaluate(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).type)).toBe('back_forward'); await state(page, 'playing', 4000);
});
test('every other page counts as another page', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000);
  for (const p of ['/menu/', '/visit/', '/no-such-page/']) {
    await page.goto(p); await page.locator('a[href$="/"]').filter({ hasNotText: /menu|truck/i }).first().evaluate(a => { (a as HTMLAnchorElement).href = '/'; (a as HTMLElement).click(); }); await page.waitForURL(u => u.pathname === '/');
    await state(page, 'done', 3000); expect((await events(page)).map(e => e.name), p).toEqual(['rest']);
  }
});
test('the back button from the menu rests, then a refresh plays', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000);
  await page.getByRole('link', { name: 'See the menu' }).click(); await page.waitForURL('**/menu/'); await page.goBack(); await state(page, 'done', 3000); expect((await events(page)).map(e => e.name)).toEqual(['rest']);
  await page.reload(); await state(page, 'playing', 4000);
});
test('coming back through a link rests once; opening or refreshing after that plays', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000);
  await page.getByRole('link', { name: 'See the menu' }).click(); await page.waitForURL('**/menu/'); await page.locator('.home').click(); await state(page, 'done', 3000);
  await page.reload(); await state(page, 'playing', 4000); await page.keyboard.press('Escape'); await page.goto('/menu/'); await page.goto('/'); await state(page, 'playing', 4000);
});
test('someone who starts on the menu sees it on their first trip home', async ({ page }) => {
  await page.goto('/menu/'); await page.locator('.home').click(); await state(page, 'playing');
});
test('data saver does not stop it', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } })); await page.goto('/'); await state(page, 'playing');
});
test('no buttons over the scene, during the intro or after it', async ({ page }) => {
  await page.goto('/'); const over = page.locator('#stage').getByRole('button'); await state(page, 'playing'); await expect(over).toHaveCount(0);
  await page.keyboard.press('Escape'); await state(page, 'done', 1000); await expect(over).toHaveCount(0);
});
test('Escape finishes', async ({ page }) => { await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000); await usable(page); });
test('tabbing to a link mid-intro finishes, so focus is never on something invisible', async ({ page }) => {
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Tab'); await state(page, 'done', 1000);
  await expect(page.getByRole('link', { name: 'See the menu' })).toBeFocused(); await usable(page);
});
test('a phone set to reduce motion gets the whole thing: the intro, then a scene that is still alive', async ({ browser }) => {
  const page = await browser.newPage({ ...devices['iPhone 14'], defaultBrowserType: undefined, reducedMotion: 'reduce' } as any); await listen(page); await page.goto('/');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true); await state(page, 'playing');
  const truck = () => page.locator('#truck').evaluate(e => e.style.transform); const from = await truck(); await expect.poll(truck).not.toBe(from);
  await state(page, 'done'); expect((await events(page)).map(e => e.name).filter(n => n !== 'lite')).toEqual(['start', 'complete']); await usable(page);
  const moving = await page.evaluate(() => [...new Set(document.getAnimations().map(a => (a as CSSAnimation).animationName))]); for (const m of ['turn', 'bob', 'blink']) expect(moving).toContain(m);
  await page.reload(); await state(page, 'playing'); await page.close();
});
test('animation code fails to download: finished scene and an error event', async ({ page }) => {
  await page.route(/timeline/, r => r.abort()); await page.goto('/'); await state(page, 'done', 6000); await usable(page);
  expect((await events(page)).map(e => e.name)).toEqual(['error', 'rest']); await expect(page.locator('.head img')).toBeVisible();
});
test('page script never arrives: still picture within 6 seconds', async ({ page }) => {
  await page.route(/\/_astro\/.*\.js/, r => r.abort()); await page.goto('/'); await state(page, 'done', 6500);
  await expect(page.locator('html')).toHaveAttribute('data-intro', 'failed'); await usable(page);
  await expect.poll(() => page.locator('.poster img').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(800);
});
test('JavaScript off: still picture, name and links', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await page.goto('/');
  await expect(page.locator('.poster img')).toBeVisible(); await expect(page.getByRole('link', { name: 'Find the truck' })).toBeVisible(); await expect(page.getByRole('button')).toHaveCount(0); await expect(page.locator('.film video')).toHaveAttribute('controls');
});
test('storage blocked (private browsing): still plays', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }));
  await page.goto('/'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000); await usable(page);
});
test('a missing picture does not stop the intro', async ({ page }) => {
  await page.route(/kofta1/, r => r.fulfill({ status: 404 })); await page.goto('/'); await state(page, 'playing'); await state(page, 'done'); await usable(page);
  expect((await events(page)).map(e => e.name)).not.toContain('error');
});
test('a link ending in ?intro=play plays it', async ({ page }) => {
  await page.goto('/?intro=play'); await state(page, 'playing'); await page.keyboard.press('Escape'); await state(page, 'done', 1000); await usable(page);
});
test('the animation ends on exactly the picture returning visitors see', async ({ page, context }) => {
  const freeze = (p: Page) => p.addStyleTag({ content: '*{animation:none!important;outline:none!important}.smoke{display:none}' });
  await page.goto('/'); await state(page, 'playing'); await freeze(page); await page.keyboard.press('Escape'); await state(page, 'done', 1000); await page.waitForTimeout(150);
  const other = await context.newPage(); await other.setViewportSize({ width: 1280, height: 800 }); await other.goto('/?intro=skip'); await state(other, 'done', 3000); await freeze(other); await other.waitForTimeout(150);
  const [a, b] = await Promise.all([page.screenshot(), other.screenshot()].map(async s => sharp(await s).removeAlpha().greyscale().raw().toBuffer()));
  let off = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 24) off++;
  expect(off / a.length).toBeLessThan(0.002);
});
test('the platter never leaves his hands', async ({ page }) => {
  await page.goto('/?intro=skip#debug'); await state(page, 'done'); const bar = page.getByLabel('Scrub through the animation');
  /** Dish and thumbs measured against the hoodie, in hoodie widths. */
  const grip = () => page.evaluate(() => {
    const [coat, thumbs, dish] = ['.man > img:first-child', '.man > img:last-child', '#dish'].map(s => document.querySelector(s)!.getBoundingClientRect());
    return [dish.left - coat.left, dish.top - coat.top, thumbs.left - coat.left, thumbs.top - coat.top, dish.width].map(v => v / coat.width);
  });
  const rest = await grip();
  for (const at of [450, 465, 480, 500, 540, 600, 680, 760, 800, 840]) {
    await bar.fill(String(at)); (await grip()).forEach((v, i) => expect(Math.abs(v - rest[i]), `measure ${i} at ${at / 10}%`).toBeLessThan(0.02));
  }
});
test('below the scene: who Mahmoud is, and the next section peeks in to say there is more', async ({ page }) => {
  await page.goto('/?intro=skip'); await state(page, 'done', 3000);
  const top = await page.locator('.story').evaluate(e => innerHeight - e.getBoundingClientRect().top); expect(top).toBeGreaterThan(10); expect(top).toBeLessThan(60);
  await page.locator('.story').scrollIntoViewIfNeeded(); await expect(page.getByRole('heading', { name: 'Meet Mahmoud' })).toBeVisible(); await expect(page.locator('.story')).toContainText('1983');
});
test('the video downloads and plays, with sound, only once someone presses play', async ({ page }) => {
  const films: string[] = []; page.on('request', r => /\.mp4/.test(r.url()) && films.push(r.url()));
  await page.goto('/?intro=skip'); await state(page, 'done', 3000); const play = page.getByRole('button', { name: 'Watch the video' }), video = page.locator('.film video');
  await play.scrollIntoViewIfNeeded(); await page.waitForTimeout(400); expect(films).toEqual([]);
  await expect(page.locator('.film figcaption')).toHaveText('Video by Workers Club NYC, by Bandana');
  await play.click(); await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.4);
  expect(await video.evaluate((v: HTMLVideoElement) => [v.muted, v.controls, v.paused, Math.round(v.duration)])).toEqual([false, true, false, 82]); await expect(play).toBeHidden(); await expect(video).toBeFocused();
});
test('a video that cannot load says so and can be tried again', async ({ page }) => {
  await page.route(/\.mp4/, r => r.abort()); await page.goto('/?intro=skip'); await state(page, 'done', 3000);
  await page.getByRole('button', { name: 'Watch the video' }).click(); const again = page.getByRole('button', { name: 'Try again' }); await expect(again).toBeFocused();
  await page.unroute(/\.mp4/); await again.click(); await expect.poll(() => page.locator('.film video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.2);
});
test('first visit: the intro needs less than 900 KB, the whole page less than 1000', async ({ page }) => {
  let intro = 0, later = 0; const got: Promise<{ url: string; size: number } | null>[] = [];
  page.on('response', r => got.push(r.body().then(b => ({ url: r.url(), size: b.length })).catch(() => null)));
  await page.goto('/'); await state(page, 'playing'); await page.waitForLoadState('networkidle');
  const below = await page.locator('.story img').evaluateAll(l => l.map(i => (i as HTMLImageElement).currentSrc)); expect(below.every(Boolean)).toBe(true);
  for (const f of await Promise.all(got)) if (f) below.includes(f.url) ? (later += f.size) : (intro += f.size);
  console.log(`first visit: ${Math.round(intro / 1024)} KB for the intro, ${Math.round(later / 1024)} KB below it`); expect(intro).toBeLessThan(900 * 1024); expect(intro + later).toBeLessThan(1000 * 1024);
});
for (const [w, h] of [[1920, 1080], [1024, 768], [820, 1180], [390, 844], [360, 640], [844, 390]])
  test(`fits ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h }); await page.goto('/?intro=skip'); await state(page, 'done', 3000); await usable(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    for (const s of ['.sign.up', '.sign.lo', '.head', '.dish']) await expect(page.locator(s).first()).toBeInViewport({ ratio: 0.98 });
    const [road, text] = await Promise.all([page.locator('.road i').last().boundingBox(), page.locator('.cta p').boundingBox()]); expect(road!.y + road!.height).toBeLessThanOrEqual(text!.y);
  });
