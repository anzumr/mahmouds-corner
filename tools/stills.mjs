/** Renders the fallback pictures, the link-preview picture and the favicon from the real page. Run after `npm run build`, then build again. */
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const port = 4399, server = spawn('npx', ['astro', 'preview', '--ignore-lock', '--port', String(port)], { stdio: 'ignore', detached: true });
try {
  for (let i = 0; i < 50; i++) { try { await fetch(`http://localhost:${port}`); break; } catch { await new Promise(r => setTimeout(r, 200)); } }
  mkdirSync('public', { recursive: true });
  const browser = await chromium.launch(), hide = '.cta>*,.replay{visibility:hidden} *{animation:none!important} .stage{height:100vh!important} .story,footer{display:none!important}';
  const shoot = async (w, h, scale) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    await page.goto(`http://localhost:${port}/?intro=skip`); await page.waitForSelector('html[data-state=done]'); await page.addStyleTag({ content: hide }); await page.evaluate(() => dispatchEvent(new Event('resize'))); await page.waitForTimeout(300);
    const s = await page.screenshot(); await page.close(); return sharp(s);
  };
  const [wide, tall, share] = await Promise.all([shoot(1600, 900, 1.2), shoot(430, 860, 2), shoot(1200, 630, 1)]);
  await wide.webp({ quality: 78 }).toFile('public/poster-wide.webp'); await tall.webp({ quality: 78 }).toFile('public/poster-tall.webp'); await share.jpeg({ quality: 84 }).toFile('public/share.jpg');
  const head = readFileSync('src/assets/intro/head.webp').toString('base64'), page = await browser.newPage({ viewport: { width: 192, height: 192 } });
  await page.setContent(`<body style="margin:0;background:none"><svg viewBox="-100 -100 200 200" width="192" height="192"><circle r="98" fill="#12304A"/><circle r="93" fill="#FDEE84"/><circle r="74" fill="none" stroke="#E9AE3A" stroke-width="20"/><image href="data:image/webp;base64,${head}" x="-56" y="-90" width="115" height="180"/></svg>`);
  await page.waitForTimeout(200); await sharp(await page.screenshot({ omitBackground: true })).png({ palette: true }).toFile('public/favicon.png');
  // the parked truck on the visit page
  const lot = await browser.newPage({ viewport: { width: 1720, height: 1120 } });
  await lot.goto(`http://localhost:${port}/?intro=skip`); await lot.waitForSelector('html[data-state=done]');
  await lot.addStyleTag({ content: `*{animation:none!important} .story,footer{display:none!important} html,body,.stage{background:none!important} .world>:not(.truck),.stage>:not(.world),.smoke{display:none!important} .world{transform:translate(90px,330px)!important}` });
  await lot.waitForTimeout(200); await sharp(await lot.screenshot({ omitBackground: true })).trim().resize({ width: 1400 }).webp({ quality: 84 }).toFile('src/assets/visit/truck.webp');
  // the whole logo, from the badge painted on the truck
  await lot.setViewportSize({ width: 568, height: 584 });
  await lot.evaluate(() => { const b = document.querySelector('.badge'); b.style.cssText = 'display:block;width:568px;height:584px'; document.body.replaceChildren(b); });
  await lot.waitForTimeout(200); mkdirSync('src/assets/brand', { recursive: true });
  await sharp(await lot.screenshot({ omitBackground: true })).trim().webp({ quality: 92 }).toFile('src/assets/brand/logo.webp');
  await browser.close(); console.log(readdirSync('public').join(' '));
} finally { try { process.kill(-server.pid); } catch { /* already stopped */ } }
