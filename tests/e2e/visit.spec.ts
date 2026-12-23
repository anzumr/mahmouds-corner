import { expect, test } from '@playwright/test';
import { site } from '../../src/config/site';

test('Find the truck answers when, where and how to get there', async ({ page }) => {
  await page.goto('/?intro=skip'); await page.getByRole('link', { name: 'Find the truck' }).click(); await expect(page).toHaveURL(/\/visit\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find the truck');
  expect((await page.locator('#hours li').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim())).toEqual(['Monday to Saturday 11 AM to midnight', 'Sunday 11 AM to 9 PM']);
  for (const name of ['Get directions', 'Open in Google Maps']) expect(new URL((await page.getByRole('link', { name }).first().getAttribute('href'))!).searchParams.get('query')).toContain(site.address!);
});
test('catering is a phone call away', async ({ page }) => {
  await page.goto('/visit/'); await page.getByRole('navigation').getByRole('link', { name: 'Catering' }).click();
  const call = page.locator('#catering').getByRole('link'); await expect(call).toBeInViewport({ ratio: 1 }); await expect(call).toHaveAttribute('href', 'tel:+19172952281');
});
test('every page shows the corner and leads to the other pages and the profiles', async ({ page }) => {
  for (const [path, others] of [['/?intro=skip', ['/menu/', '/visit/']], ['/menu/', ['/visit/']], ['/visit/', ['/menu/']]] as const) {
    await page.goto(path); await expect(page.getByText(site.address!).first()).toBeVisible();
    const links = await page.locator('footer a').evaluateAll(l => l.map(a => a.getAttribute('href'))); expect(links).toEqual(expect.arrayContaining([...others, ...site.profiles.map(p => p.href)]));
    for (const p of site.profiles) await expect(page.getByRole('link', { name: p.label, exact: true }).locator('svg')).toBeVisible();
  }
});
test('every picture on every page loads, says what it shows or is marked as decoration', async ({ page }) => {
  for (const path of ['/?intro=skip', '/menu/', '/visit/', '/404.html']) {
    await page.goto(path); const bad = await page.evaluate(async () => {
      const out: string[] = []; for (const i of document.images) { if (!i.checkVisibility()) continue; i.loading = 'eager'; await i.decode().catch(() => out.push(`broken ${i.src}`)); if (!i.hasAttribute('alt')) out.push(`no alt ${i.src}`); } return out;
    }); expect(bad, path).toEqual([]);
  }
});
test('the logo with Mahmoud leads home from every page that has it', async ({ page }) => {
  for (const path of ['/menu/', '/visit/']) { await page.goto(path); const l = page.getByRole('link', { name: 'Mahmoud’s Corner, home page' }); await expect(l.locator('img')).toBeInViewport({ ratio: 1 }); await expect(l).toHaveAttribute('href', '/'); }
});
test('works with JavaScript off and downloads none', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(), files: string[] = []; page.on('request', r => files.push(r.url()));
  await page.goto('/visit/', { waitUntil: 'networkidle' }); await expect(page.getByRole('heading', { name: 'Hours' })).toBeVisible(); expect(files.filter(f => /\.js(\?|$)/.test(f))).toEqual([]);
});
for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [1024, 700], [1440, 900], [2560, 1300]]) test(`visit page fits ${w} by ${h}`, async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } }); await page.goto('/visit/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(w);
  await expect(page.getByRole('link', { name: 'Get directions' }).filter({ visible: true }).first()).toBeInViewport({ ratio: 1 });
  expect(await page.locator('a:visible').evaluateAll(l => l.filter(e => e.getBoundingClientRect().height < 44).map(e => e.textContent))).toEqual([]);
  const box = (s: string) => page.locator(s).first().evaluate(e => e.getBoundingClientRect().toJSON()), [nav, h1, address, truck] = await Promise.all(['nav', 'h1', '.hello p', '.truck'].map(box)), logo = await box('.logo');
  expect(Math.max(nav.bottom, logo.bottom), 'logo and links clear of the title').toBeLessThanOrEqual(h1.top + 6); // side by side on wide screens, stacked on phones
  expect(address.right <= truck.left + truck.width * .06 || address.bottom <= truck.top, 'address clear of the truck').toBe(true);
  // the last links are not hidden behind the phone's button bar
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  expect(await page.getByRole('link', { name: 'Yelp' }).evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + 4, r.y + r.height / 2)); })).toBe(true); await page.close();
});
test('first visit to the visit page stays under 400 KB', async ({ page }) => {
  const got: Promise<number>[] = []; page.on('response', r => got.push(r.body().then(b => b.length).catch(() => 0)));
  await page.goto('/visit/', { waitUntil: 'networkidle' }); const kb = (await Promise.all(got)).reduce((a, b) => a + b, 0) / 1024; console.log(`visit page: ${Math.round(kb)} KB`); expect(kb).toBeLessThan(400);
});
