/** Review controls, loaded only with ?debug (or #debug) in the address: play, half speed, scrub, frame time and the event log. */
import '../styles/debug.css';
import { load, log, monitor, play } from './boot';

export async function mount() {
  const { tl, beats } = await load(), root = document.documentElement;
  root.dataset.debug = '';
  document.body.insertAdjacentHTML('beforeend', `<div class="deck" role="group" aria-label="Review controls"><div class="row"><button type="button" data-a="play">Pause</button><button type="button" data-a="again">Replay</button><button type="button" data-a="slow" aria-pressed="false">Half speed</button><output></output></div><input type="range" min="0" max="1000" value="1000" aria-label="Scrub through the animation"><div class="log"></div></div>`);
  const deck = document.querySelector<HTMLElement>('.deck')!, out = deck.querySelector('output')!, bar = deck.querySelector('input')!, info = deck.querySelector<HTMLElement>('.log')!;
  const btn = (a: string) => deck.querySelector<HTMLButtonElement>(`[data-a=${a}]`)!;
  btn('play').onclick = () => { tl.progress() === 1 || root.dataset.state === 'done' ? play() : tl.paused(!tl.paused()); };
  btn('again').onclick = () => play();
  btn('slow').onclick = () => { const on = tl.timeScale() === 1; tl.timeScale(on ? 0.5 : 1); btn('slow').setAttribute('aria-pressed', String(on)); };
  bar.oninput = () => { root.dataset.intro = 'play'; root.dataset.state = 'playing'; tl.pause().progress(Math.max(0.0002, +bar.value / 1000)); };
  const tick = () => {
    const resting = root.dataset.state === 'done', t = resting ? tl.duration() : tl.time(), last = log.at(-1);
    out.textContent = `${beats.filter(([b]) => t >= b).at(-1)?.[1]}, ${t.toFixed(1)}s`;
    if (document.activeElement !== bar || !tl.paused()) bar.value = String((t / tl.duration()) * 1000);
    btn('play').textContent = resting || tl.paused() ? 'Play' : 'Pause';
    info.textContent = `${monitor.median ? `${monitor.median.toFixed(0)} ms per frame. ` : ''}Last event: ${last ? `${last.name} at ${(last.at / 1000).toFixed(1)}s${last.detail ? ` (${last.detail})` : ''}` : 'none yet'}`;
    requestAnimationFrame(tick);
  };
  tick();
}
