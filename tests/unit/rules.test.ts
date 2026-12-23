import { describe, expect, it } from 'vitest';
import { decideMode, readSeen, writeSeen } from '../../src/intro/visit';
import { FrameMonitor } from '../../src/intro/health';
import { actions, business, type Site } from '../../src/config/site';

describe('decideMode', () => {
  const base = { seen: false, reduced: false, saveData: false, force: null };
  it('plays on a first visit', () => expect(decideMode(base)).toBe('play'));
  it.each([['seen'], ['reduced'], ['saveData']])('rests when %s', k => expect(decideMode({ ...base, [k]: true })).toBe('still'));
  it('can be forced for a returning visitor', () => expect(decideMode({ ...base, seen: true, force: 'play' })).toBe('play'));
  it('never overrides reduced motion', () => expect(decideMode({ ...base, reduced: true, force: 'play' })).toBe('still'));
  it('treats blocked storage as a first visit', () => {
    const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
    expect(readSeen(broken)).toBe(false); expect(() => writeSeen(broken)).not.toThrow();
  });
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

describe('actions', () => {
  const site: Site = { name: 'x', tagline: 'y', address: null, registeredAddress: '9 Base Rd', phone: null, social: { instagram: 'a', facebook: 'b', yelp: 'c' }, menuPath: null, mapsSearch: "Mahmoud's Corner Queens" };
  it('offers only the map while there is no menu', () => {
    const a = actions(site); expect(a.map(x => x.label)).toEqual(['Find the truck']); expect(a[0].primary).toBe(true);
    expect(a[0].href).toContain("query=Mahmoud's%20Corner%20Queens");
  });
  it('leads with the menu once there is one', () => {
    const a = actions({ ...site, menuPath: '/menu' }); expect(a.map(x => [x.label, x.primary])).toEqual([['See the menu', true], ['Find the truck', false]]);
  });
  it('offers a call once there is a phone number', () => {
    const a = actions({ ...site, phone: '(212) 555-0123' }); expect(a.map(x => [x.label, x.href.slice(0, 16), x.primary])).toEqual([['Find the truck', 'https://www.goog', true], ['Call to order', 'tel:+12125550123', false]]);
  });
  it('never sends people to the registered address', () => expect(actions(site)[0].href).not.toContain('Base'));
  it('uses the confirmed address when set', () => expect(actions({ ...site, address: '1 Main St' })[0].href).toContain('query=1%20Main%20St'));
});

describe('business details for search engines', () => {
  const site: Site = { name: 'x', tagline: 'y', address: '34th Ave & Steinway St, Astoria, NY 11103', registeredAddress: '9 Base Rd', phone: '(212) 555-0123', social: { instagram: 'a', facebook: 'b', yelp: 'c' }, menuPath: null, mapsSearch: 'z' };
  it('splits the address into its parts', () => expect(business(site).address).toMatchObject({ streetAddress: '34th Ave & Steinway St', addressLocality: 'Astoria', addressRegion: 'NY', postalCode: '11103' }));
  it('leaves out what is not confirmed', () => { const b = business({ ...site, address: null, phone: null }); expect(b).not.toHaveProperty('address'); expect(b).not.toHaveProperty('telephone'); });
});
