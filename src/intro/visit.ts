/** Who gets the animation. The same rules run inline in <head> (see Base.astro) so the choice is made before first paint. */
export type Mode = 'play' | 'still';
/** Bump the number to show everyone the intro again after a redesign. */
export const SEEN_KEY = 'mc-intro-v1';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function decideMode(o: { seen: boolean; reduced: boolean; saveData: boolean; force: string | null }): Mode {
  if (o.reduced) return 'still';
  if (o.force === 'play') return 'play';
  return o.seen || o.saveData || o.force === 'skip' ? 'still' : 'play';
}

/** Private browsing can make storage throw; that simply counts as a first visit. */
export function readSeen(s: Store): boolean { try { return s.getItem(SEEN_KEY) !== null; } catch { return false; } }
export function writeSeen(s: Store): void { try { s.setItem(SEEN_KEY, String(Date.now())); } catch { /* storage blocked */ } }
