/**
 * Who gets the animation: everyone who opens or refreshes the site. Only two people do not: someone whose device asks for
 * less motion, and someone coming back to the home page from another page here, who has just seen it.
 * The same rules run inline in <head> (IntroGate.astro) so the choice is made before first paint.
 */
export type Mode = 'play' | 'still';
export type Choice = { mode: Mode; /** Shown in the review bar (#debug) and sent with the `rest` event. */ why: string };
/** Kept in session storage, so it is forgotten when the tab closes. */
export const SEEN_KEY = 'mc-intro';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function choose(o: { seen: boolean; reduced: boolean; force: string | null; fromSite: boolean; arrival: string }): Choice {
  if (o.reduced) return { mode: 'still', why: 'this device asks for less motion' };
  if (o.force === 'play') return { mode: 'play', why: '' };
  if (o.force === 'skip') return { mode: 'still', why: 'the address says skip' };
  if (o.seen && o.arrival !== 'reload' && (o.fromSite || o.arrival === 'back_forward')) return { mode: 'still', why: 'back from another page' };
  return { mode: 'play', why: '' };
}

/** Private browsing can make storage throw; that simply counts as not seen yet. */
export function readSeen(s: Store): boolean { try { return s.getItem(SEEN_KEY) !== null; } catch { return false; } }
export function writeSeen(s: Store): void { try { s.setItem(SEEN_KEY, '1'); } catch { /* storage blocked */ } }
