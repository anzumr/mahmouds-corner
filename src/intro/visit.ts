/**
 * Who gets the animation: everyone who opens or refreshes the site, whatever their phone's settings (the owner's decision).
 * Only someone coming back to the home page from another page here does not, because they have just seen it.
 *
 * Browser signals alone cannot tell that apart: a tab that a phone dropped from memory and reopens later looks exactly like
 * the back button. So each tab keeps a note: 'home' once the intro has been seen, changed to 'away' by the other pages
 * (LeftHome.astro), and back to 'home' as soon as the home page has read it. When in doubt, it plays.
 * The same rules run inline in <head> (IntroGate.astro) so the choice is made before first paint.
 */
export type Mode = 'play' | 'still';
export type Choice = { mode: Mode; /** Shown in the review bar (?debug) and sent with the `rest` event. */ why: string };
export type Note = 'home' | 'away' | null;
/** Kept in session storage, so it is forgotten when the tab closes. */
export const SEEN_KEY = 'mc-intro';

export function choose(o: { note: Note; force: string | null; fromSite: boolean; arrival: string }): Choice {
  if (o.force === 'play') return { mode: 'play', why: '' };
  if (o.force === 'skip') return { mode: 'still', why: 'the address says skip' };
  if (o.note === 'away' && o.arrival !== 'reload' && (o.fromSite || o.arrival === 'back_forward')) return { mode: 'still', why: 'back from another page' };
  return { mode: 'play', why: '' };
}

/** Private browsing can make storage throw; then there is simply no note and the intro plays. */
export function writeSeen(s: Pick<Storage, 'setItem'>): void { try { s.setItem(SEEN_KEY, 'home'); } catch { /* storage blocked */ } }
