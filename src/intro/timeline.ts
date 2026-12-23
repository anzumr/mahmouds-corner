/** The opening animation. Loaded only when it is going to play. Everything ends exactly at the CSS defaults. */
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';

export type Pose = { cam: number; truck: number };
export type Intro = { tl: gsap.core.Timeline; beats: [time: number, name: string][] };

gsap.registerPlugin(CustomEase, CustomWiggle);
CustomEase.create('park', 'M0,0 C0.26,0.36 0.52,1 1,1');
CustomWiggle.create('rock', { wiggles: 5, type: 'easeOut' });
CustomWiggle.create('shake', { wiggles: 7, type: 'easeOut' });

export function buildIntro(stage: HTMLElement, pose: Pose, draw: () => void): Intro {
  const $$ = <T extends Element = HTMLElement>(s: string) => [...stage.querySelectorAll<T>(s)], $ = (s: string) => $$(s)[0];
  const food = Object.fromEntries($$('[data-food]').map(e => [e.dataset.food!, e]));
  const puffs = $$('.dust i'), birds = $$<SVGSVGElement>('.bird'), beats: Intro['beats'] = [];
  const tl = gsap.timeline({ paused: true, onUpdate: draw });
  const beat = (t: number, name: string) => void beats.push([t, name]);

  // starting pose
  tl.set(pose, { cam: 0, truck: 2300 }, 0)
    .set('#man', { scale: 0.78, y: 330 }, 0)
    .set('#paneL', { x: 0 }, 0).set('#paneR', { x: 0 }, 0)
    .set('#plane', { rotationX: 52 }, 0).set(Object.values(food), { autoAlpha: 0, z: 300 }, 0)
    .set('#signLo', { rotation: 4, rotationY: -82 }, 0).set('#signUp', { rotation: 20, rotationY: 82 }, 0)
    .set(puffs, { scale: 0, opacity: 0.95 }, 0).set(birds, { opacity: 1 }, 0)
    .set($('#cta').children, { y: 90, opacity: 0 }, 0)
    .set('#manclip', { clipPath: 'inset(462px 252px 0px 202px)', zIndex: 0 }, 0).set('#skip', { autoAlpha: 1 }, 0);

  beat(0, 'Empty corner');
  tl.fromTo('#sun', { y: 620, rotation: -50 }, { y: 0, rotation: 0, duration: 1.5, ease: 'power3.out' }, 0)
    .set('#lampRed', { opacity: 0 }, 0.3).set('#lampGreen', { opacity: 1 }, 0.3);
  // pigeons scatter as the truck turns in
  birds.forEach((b, i) => {
    const t = 0.5 + i * 0.07;
    tl.to(b, { x: -420 - i * 150, y: -640 - i * 60, rotation: 14, duration: 1.25, ease: 'power1.in' }, t).set(b, { opacity: 0 }, t + 1.25)
      .to(b.querySelector('.wing'), { rotation: -75, scaleY: 1.5, duration: 0.07, repeat: 17, yoyo: true, ease: 'sine.inOut' }, t);
  });

  beat(0.35, 'Truck pulls up');
  tl.to(pose, { truck: 0, duration: 1.75, ease: 'park' }, 0.35)
    .to('#body', { y: -3, duration: 0.07, repeat: 19, yoyo: true, ease: 'sine.inOut' }, 0.35)
    .to('#body', { rotation: -1.7, duration: 0.55, ease: 'power2.in' }, 1.38)
    .to('#body', { rotation: 0, duration: 1, ease: 'elastic.out(1.1,.32)' }, 1.98)
    .to('#signLo', { rotationY: 1080, duration: 1.7, ease: 'power2.out' }, 1)
    .to('#signUp', { rotationY: -1080, duration: 1.9, ease: 'power2.out' }, 1)
    .to('#signUp', { rotation: 22.5, duration: 1, ease: 'shake' }, 2)
    .set('#lampGreen', { opacity: 0 }, 2.05).set('#lampRed', { opacity: 1 }, 2.05);
  puffs.forEach((p, i) => tl.to(p, { keyframes: [{ scale: 1, duration: 0.22, ease: 'power2.out' }, { scale: 1.5, opacity: 0, duration: 0.55, ease: 'power1.out' }], x: -70 - (i % 6) * 26, y: -14 - (i % 3) * 20 }, 1.62 + (i % 6) * 0.05));

  beat(2.15, 'Window opens');
  tl.to(pose, { cam: 1, duration: 1.05, ease: 'power3.inOut' }, 2.05)
    .to('#paneL', { x: -124, duration: 0.42, ease: 'back.out(1.5)' }, 2.5)
    .to('#paneR', { x: 168, duration: 0.42, ease: 'power3.out' }, 2.5);

  beat(2.75, 'Mahmoud leans out');
  tl.to('#man', { y: 96, duration: 0.38, ease: 'back.out(1.6)' }, 2.72)
    .fromTo('#head', { rotation: 0 }, { rotation: -5, duration: 0.28, ease: 'power2.out' }, 2.8)
    .to('#man', { scale: 0.74, y: 130, duration: 0.16, ease: 'power2.in' }, 3.24)
    // up from behind the counter with the platter; once it clears the sill he leans out over it
    .set('#manclip', { clipPath: 'inset(-300px -300px 0px -300px)' }, 3.4)
    .to('#man', { scale: 0.84, y: -112, duration: 0.2, ease: 'power2.out' }, 3.4)
    .set('#manclip', { clipPath: 'none', zIndex: 1 }, 3.6)
    .to('#man', { scale: 1, y: 0, duration: 0.44, ease: 'back.out(1.9)' }, 3.6)
    .to('#head', { rotation: 3.5, duration: 0.2, ease: 'power2.out' }, 3.4)
    .to('#head', { rotation: 0, duration: 0.8, ease: 'elastic.out(1,.4)' }, 3.6)
    .to('#bottles > g', { keyframes: [{ y: -26, duration: 0.14, ease: 'power2.out' }, { y: 0, duration: 0.2, ease: 'bounce.out' }], stagger: 0.05 }, 3.46)
    .to('#body', { rotation: 0.5, duration: 0.9, ease: 'rock' }, 3.45);

  beat(4.05, 'Platter gets loaded');
  const drop = (n: string, t: number, spin: number) =>
    tl.set(food[n], { autoAlpha: 1 }, t).fromTo(food[n], { z: 640, rotation: spin, scale: 0.86 }, { z: 0, rotation: 0, scale: 1, duration: 0.34, ease: 'power2.in', immediateRender: false }, t)
      .to('#man', { keyframes: [{ y: 6, duration: 0.07, ease: 'power2.out' }, { y: 0, duration: 0.16, ease: 'back.out(3)' }] }, t + 0.33);
  tl.set(food.bed, { autoAlpha: 1, z: 0 }, 4.05).fromTo(food.bed, { scale: 0.1 }, { scale: 1, duration: 0.42, ease: 'back.out(1.3)', immediateRender: false }, 4.05);
  drop('fries', 4.38, 25); drop('eggplant', 4.52, -60); drop('kofta1', 4.62, -40); drop('kofta2', 4.76, 35);
  drop('chickenA', 4.92, -20); drop('chickenB', 5.05, 16); drop('chickenC', 5.18, -14); drop('sauces', 5.38, 30);

  beat(5.8, 'Here you go');
  tl.to('#plane', { rotationX: 6, duration: 0.7, ease: 'back.out(1.7)' }, 5.8)
    .to('#man', { scale: 1.06, duration: 0.34, ease: 'power2.out' }, 5.8).to('#man', { scale: 1, duration: 0.5, ease: 'power2.inOut' }, 6.35)
    .to('#head', { rotation: -4, duration: 0.3, ease: 'power2.out' }, 5.85).to('#head', { rotation: 0, duration: 0.6, ease: 'power2.inOut' }, 6.55)
    .to('#lidR', { opacity: 1, duration: 0.05 }, 6.11).to('#lidR', { opacity: 0, duration: 0.06 }, 6.41);

  beat(6.6, 'Home page');
  tl.to(pose, { cam: 2, duration: 1.15, ease: 'power3.inOut' }, 6.4).set('#skip', { autoAlpha: 0 }, 6.95)
    .to($('#cta').children, { y: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.4)', stagger: 0.09 }, 7);

  return { tl, beats };
}
