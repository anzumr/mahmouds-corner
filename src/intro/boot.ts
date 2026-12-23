/**
 * Runs the opening. Three rules:
 *  1. The resting scene must always be reachable: any failure lands there, never on an empty street.
 *  2. Returning visitors download no animation code; it is fetched only to play or replay.
 *  3. Everything that happens is announced as an `mc:intro` event and a performance mark, so it can be measured.
 */
import { cameraAt, isTall, signOffset, toTransform, type View } from './camera';
import { FrameMonitor } from './health';
import type { Intro } from './timeline';
import { writeSeen } from './visit';

type EventName = 'rest' | 'start' | 'complete' | 'skip' | 'lite' | 'error';
const root = document.documentElement;
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const stage = el('stage'), world = el('world'), post = el('post'), truck = el('truck'), cta = el('cta'), far = el('far'), near = el('near');
const wheels = [...stage.querySelectorAll<SVGElement>('.wheel')];
const pose = { cam: 2, truck: 0 };
export const log: { name: EventName; at: number; detail?: string }[] = [];
export const monitor = new FrameMonitor();

function emit(name: EventName, detail?: string) {
  const e = { name, at: Math.round(performance.now()), detail };
  log.push(e); performance.mark(`mc:intro:${name}`);
  window.dispatchEvent(new CustomEvent('mc:intro', { detail: e }));
}

let view: View;
const measure = () => { view = { w: stage.clientWidth, h: stage.clientHeight, textH: cta.offsetHeight }; };
export function draw() {
  const c = cameraAt(pose.cam, view), drift = c.x - 885, o = signOffset(view);
  world.style.transform = toTransform(c);
  if (!('lite' in root.dataset)) { far.style.transform = `translateX(${drift * 0.5}px)`; near.style.transform = `translateX(${drift * 0.25}px)`; }
  stage.toggleAttribute('data-tall', isTall(view)); post.style.transform = `translate(${o.x}px,${o.y}px)`;
  truck.style.transform = `translateX(${pose.truck}px)`;
  for (const w of wheels) w.style.transform = `rotate(${(pose.truck / 88) * (180 / Math.PI)}deg)`;
}

/** Waits for pictures and lettering, but never longer than `ms`. A picture that fails to load does not hold up the rest. */
const artReady = (ms: number) => Promise.race([
  Promise.all([document.fonts?.ready, ...[...world.querySelectorAll('img')].map(i => i.decode().catch(() => {}))]),
  new Promise(r => setTimeout(r, ms)),
]);

let intro: Intro | undefined, frame = 0;
function finish(how: 'complete' | 'skip') {
  if (root.dataset.state !== 'playing') return;
  cancelAnimationFrame(frame);
  if (how === 'skip') intro!.tl.progress(1);
  intro!.tl.pause(); root.dataset.state = 'done'; writeSeen(localStorageOrNull()); emit(how);
}
const localStorageOrNull = () => { try { return localStorage; } catch { return { getItem: () => null, setItem: () => {} }; } };

function watch() {
  let last = 0;
  const step = (now: number) => {
    if (last && !intro!.tl.paused()) {
      const v = monitor.sample(now - last);
      if (v === 'very-slow') { emit('lite', 'too slow, finishing'); return finish('skip'); }
      if (v === 'slow' && !('lite' in root.dataset)) { root.dataset.lite = ''; emit('lite', `${Math.round(monitor.median)} ms per frame`); }
    }
    last = now; frame = requestAnimationFrame(step);
  };
  cancelAnimationFrame(frame); frame = requestAnimationFrame(step);
}

export async function load(): Promise<Intro> {
  if (!intro) {
    const { buildIntro } = await import('./timeline');
    intro = buildIntro(stage, pose, draw);
    intro.tl.eventCallback('onComplete', () => finish('complete'));
  }
  return intro;
}
export async function play() {
  const { tl } = await load();
  // step in and out of the first instant so the starting pose is applied before anything is shown
  tl.pause().time(0.001).time(0).play();
  root.dataset.intro = 'play'; root.dataset.state = 'playing';
  emit('start'); watch();
}
function rest() { pose.cam = 2; pose.truck = 0; draw(); if (root.dataset.intro !== 'still') root.dataset.intro = 'still'; root.dataset.state = 'done'; emit('rest'); }

el('skip').addEventListener('click', () => { finish('skip'); cta.querySelector('a')?.focus({ preventScroll: true }); });
el('replay').addEventListener('click', () => play().catch(e => { emit('error', String(e)); rest(); }));
addEventListener('keydown', e => { if (e.key === 'Escape') finish('skip'); });
cta.addEventListener('focusin', () => finish('skip'));
new ResizeObserver(() => { measure(); draw(); }).observe(stage);

measure(); draw();
if (/debug/.test(location.hash + location.search)) import('./debug').then(d => d.mount());
(async () => {
  if (root.dataset.intro !== 'play' || root.dataset.state !== 'loading') { await artReady(1200); return rest(); }
  try { await Promise.all([load(), artReady(3500)]); await play(); } catch (e) { emit('error', String(e)); rest(); }
})();
