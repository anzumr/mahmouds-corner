import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { choose, writeSeen } from '../../src/intro/visit';
import { FrameMonitor } from '../../src/intro/health';
import { actions, business, mapHref, openingTimes, site as real, type Site } from '../../src/config/site';

describe('who gets the intro', () => {
  const base = { note: null, force: null, fromSite: false, arrival: 'navigate' };
  const mode = (o: Partial<Parameters<typeof choose>[0]>) => choose({ ...base, ...o }).mode;
  it('plays when the site is opened, whatever this tab did before', () => { for (const note of [null, 'home', 'away'] as const) expect(mode({ note })).toBe('play'); });
  it('plays on every refresh, even of a home page reached from the menu', () => { for (const note of [null, 'home', 'away'] as const) expect(mode({ note, fromSite: true, arrival: 'reload' })).toBe('play'); });
  it('plays when a phone reopens a tab it dropped, which looks like the back button', () => { expect(mode({ note: 'home', arrival: 'back_forward' })).toBe('play'); expect(mode({ note: 'home', fromSite: true, arrival: 'back_forward' })).toBe('play'); });
  it('plays on the first trip home for someone who started on the menu', () => expect(mode({ fromSite: true })).toBe('play'));
  it('rests when coming back from another page, and says why', () => { expect(choose({ ...base, note: 'away', fromSite: true })).toEqual({ mode: 'still', why: 'back from another page' }); expect(mode({ note: 'away', arrival: 'back_forward' })).toBe('still'); });
  it('follows the address', () => { expect(mode({ force: 'skip' })).toBe('still'); expect(mode({ note: 'away', fromSite: true, force: 'play' })).toBe('play'); });
  it('has no rule about device settings, here or in the page head', () => {
    for (const f of ['src/intro/visit.ts', 'src/components/intro/IntroGate.astro', 'src/styles/intro.css']) expect(readFileSync(f, 'utf8'), f).not.toMatch(/prefers-reduced-motion|saveData/);
  });
  it('survives blocked storage', () => expect(() => writeSeen({ setItem() { throw new Error('blocked'); } })).not.toThrow());
});

describe('FrameMonitor', () => {
  const run = (dt: number, n = 30) => { const m = new FrameMonitor(); let v = 'ok'; for (let i = 0; i < n; i++) v = m.sample(dt); return v; };
  it('is quiet at 60 fps', () => expect(run(16)).toBe('ok'));
  it('flags a slow device', () => expect(run(50)).toBe('slow'));
  it('flags a very slow device', () => expect(run(120)).toBe('very-slow'));
  it('waits for 30 frames', () => expect(run(120, 29)).toBe('ok'));
  it('ignores the gap left by a hidden tab', () => {
    const m = new FrameMonitor(); for (let i = 0; i < 29; i++) m.sample(16);
    expect(m.sample(5000)).toBe('ok'); expect(m.sample(16)).toBe('ok'); expect(m.median).toBe(16);
  });
});

const bare: Site = { name: 'x', tagline: 'y', story: null, film: null, address: null, subway: null, mapsName: "Mahmoud's Cart", registeredAddress: '9 Base Rd', phone: null, hours: [], delivery: [], social: { instagram: 'a', facebook: 'b', yelp: 'c' }, profiles: [], menuPath: null, visitPath: null };
const full: Site = { ...bare, address: '34th Ave & Steinway St, Astoria, NY 11103', phone: '(212) 555-0123', menuPath: '/menu/', visitPath: '/visit/', delivery: [{ label: 'App', href: 'https://app.test' }],
  hours: [{ from: 'Monday', to: 'Saturday', open: 11, close: 24 }, { from: 'Sunday', to: 'Sunday', open: 12, close: 21 }], profiles: [{ label: 'P', href: 'https://p.test' }] };

describe('actions', () => {
  const labels = (s: Site, page?: 'home' | 'menu' | 'visit') => actions(s, page).map(a => a.label);
  it('offers only the map while nothing else is known', () => { expect(labels(bare)).toEqual(['Find the truck']); expect(actions(bare)[0]).toMatchObject({ primary: true, href: mapHref(bare) }); });
  it('leads with what each page is for', () => {
    expect(labels(full)).toEqual(['See the menu', 'Get delivery', 'Find the truck', 'Call to order']);
    expect(labels(full, 'menu')).toEqual(['Call to order', 'Get delivery']); expect(labels(full, 'visit')).toEqual(['Get directions', 'Call to order']);
    for (const p of ['home', 'menu', 'visit'] as const) expect(actions(full, p).map(a => a.primary)).toEqual(actions(full, p).map((_, i) => i === 0));
  });
  it('hides delivery until there is an app', () => expect(labels({ ...full, delivery: [] })).not.toContain('Get delivery'));
  it('dials the number', () => expect(actions(full).at(-1)!.href).toBe('tel:+12125550123'));
  it('never sends people to the registered address', () => expect(mapHref(full)).not.toContain('Base'));
  it('asks the map for the name and the corner', () => expect(new URL(mapHref(full)).searchParams.get('query')).toBe("Mahmoud's Cart, 34th Ave & Steinway St, Astoria, NY 11103"));
});

describe('opening times', () => {
  it('reads the way people say it', () => expect(openingTimes(full)).toEqual([{ days: 'Monday to Saturday', time: '11 AM to midnight' }, { days: 'Sunday', time: 'noon to 9 PM' }]));
  it('covers every day of the week exactly once', () => { const b = business(real) as any; expect(b.openingHoursSpecification.flatMap((h: any) => h.dayOfWeek).sort()).toEqual(['Friday', 'Monday', 'Saturday', 'Sunday', 'Thursday', 'Tuesday', 'Wednesday']); });
});

describe('business details for search engines', () => {
  it('splits the address and lists the hours', () => {
    const b = business(full) as any; expect(b.address).toMatchObject({ streetAddress: '34th Ave & Steinway St', addressLocality: 'Astoria', addressRegion: 'NY', postalCode: '11103' });
    expect(b.openingHoursSpecification[0]).toMatchObject({ opens: '11:00', closes: '00:00' }); expect(b.openingHoursSpecification[0].dayOfWeek).toHaveLength(6);
  });
  it('leaves out what is not confirmed', () => { for (const k of ['address', 'telephone', 'openingHoursSpecification', 'sameAs']) expect(business(bare)).not.toHaveProperty(k); });
});

describe('outside links', () => {
  it('each have a logo', () => { for (const l of [...real.delivery, ...real.profiles]) expect(l.icon === 'logo' || existsSync(`src/assets/brands/${l.icon}.svg`), l.label).toBe(true); });
  it('are secure and carry no tracking codes', () => { for (const l of [...real.delivery, ...real.profiles]) { expect(l.href).toMatch(/^https:/); expect(l.href, l.label).not.toMatch(/utm_|rwg_token|fbclid|gclid/); } });
});

describe('links inside the site', () => {
  it('go through at(), so they also work from a folder such as GitHub Pages uses', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(f => /\.(astro|css)$/.test(f));
    expect(files.length).toBeGreaterThan(10); expect(files.filter(f => /(href|src|srcset|action)="\/|url\(["']?\//.test(readFileSync(`src/${f}`, 'utf8')))).toEqual([]);
  });
});
