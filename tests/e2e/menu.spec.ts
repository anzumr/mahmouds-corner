import { expect, test } from '@playwright/test';
import { menu, money } from '../../src/config/menu';
import { site } from '../../src/config/site';

test('first visit, then the menu, then back: the button and the sign work, and the intro does not play again', async ({ page }) => {
  await page.goto('/'); await expect(page.locator('html')).toHaveAttribute('data-state', 'playing'); await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'See the menu' }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Menu');
  await page.getByRole('link', { name: 'Mahmoud’s Corner, home page' }).click(); await expect(page).toHaveURL(/4321\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-state', 'done', { timeout: 3000 }); await expect(page.locator('html')).toHaveAttribute('data-intro', 'still');
});
test('the platter carries over from his hands to the menu', async ({ page }) => {
  await page.addInitScript(() => addEventListener('pagereveal', e => { const t = (e as any).viewTransition; (window as any).__moved = t ? t.ready.then(() => document.getAnimations().some(a => /group\(platter\)/.test((a.effect as any).pseudoElement ?? ''))) : false; }));
  await page.goto('/?intro=skip'); await expect(page.locator('html')).toHaveAttribute('data-state', 'done');
  await page.getByRole('link', { name: 'See the menu' }).click(); await page.waitForURL('**/menu/');
  await page.waitForFunction(() => '__moved' in window); // set just before the new page's first paint
  expect(await page.evaluate(() => (window as any).__moved)).toBe(true);
});
test('every item is shown beside its own price', async ({ page }) => {
  await page.goto('/menu/');
  for (const s of menu) expect((await page.locator(`#${s.id} li`).allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim())).toEqual(s.items.map(i => `${i.name} ${money(i.cents)}`));
});
test('works with JavaScript off and downloads none', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(), files: string[] = []; page.on('request', r => files.push(r.url()));
  await page.goto('/menu/'); await expect(page.getByText('Mix platter')).toBeVisible(); await expect(page.getByRole('link', { name: 'Call to order' }).first()).toBeVisible();
  expect(files.filter(f => /\.js(\?|$)/.test(f))).toEqual([]);
});
test('section links land on their section', async ({ page }) => {
  for (const s of menu.slice(1)) { // a fresh page each time: the links are at the top, so nobody taps one while the page is still gliding
    await page.goto('/menu/'); await page.getByRole('navigation').getByRole('link').nth(menu.indexOf(s)).click();
    await expect(page.locator(`#${s.id} h2`)).toBeInViewport({ ratio: 1 }); await expect(page).toHaveURL(new RegExp(`#${s.id}$`));
  }
});
test('reduced motion: nothing moves', async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: 'reduce' }); await page.goto('/menu/'); expect(await page.evaluate(() => document.getAnimations().length)).toBe(0); await page.close();
});
for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1024, 700], [1440, 900], [2560, 1300]]) test(`fits ${w} by ${h}`, async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } }); await page.goto('/menu/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(w);
  await expect(page.getByRole('link', { name: 'Call to order' }).filter({ visible: true }).first()).toBeInViewport({ ratio: 1 });
  // no name runs into its price, and nothing tappable is smaller than a fingertip
  expect(await page.locator('main .rows li').evaluateAll(l => l.filter(e => { const n = e.querySelector('.name'), p = e.querySelector('b'); return n && p && n.getBoundingClientRect().right > p.getBoundingClientRect().left; }).length)).toBe(0);
  expect(await page.locator('a:visible').evaluateAll(l => l.filter(e => e.getBoundingClientRect().height < 44).map(e => e.textContent))).toEqual([]);
  // the last line of the page is not hidden behind the phone's call bar
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.getByText(site.phone!)).toBeInViewport({ ratio: 1 });
  const hidden = await page.getByText(site.phone!).evaluate(e => { const r = e.getBoundingClientRect(); return !e.contains(document.elementFromPoint(r.x + 4, r.y + r.height / 2)); });
  expect(hidden).toBe(false); await page.close();
});
test('first visit stays under 400 KB', async ({ page }) => {
  const got: Promise<number>[] = []; page.on('response', r => got.push(r.body().then(b => b.length).catch(() => 0)));
  await page.goto('/menu/', { waitUntil: 'networkidle' }); const kb = (await Promise.all(got)).reduce((a, b) => a + b, 0) / 1024; console.log(`menu page: ${Math.round(kb)} KB`); expect(kb).toBeLessThan(400);
});

test('Get delivery on the home page lands on the ordering links', async ({ page }) => {
  await page.goto('/?intro=skip'); await page.getByRole('link', { name: 'Get delivery' }).click(); await page.waitForURL('**/menu/#delivery');
  for (const d of site.delivery) { const a = page.locator('#delivery').getByRole('link', { name: d.label }); await expect(a).toBeInViewport({ ratio: 1 }); await expect(a).toHaveAttribute('href', d.href); await expect(a.locator('svg, img')).toBeVisible(); }
});
test('a wrong address leads somewhere useful', async ({ page }) => {
  await page.goto('/404.html'); await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'See the menu' }).click(); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Menu');
});
