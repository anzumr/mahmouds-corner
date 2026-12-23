import { at } from './url';

/** Every fact about the business lives here. Leave a value null (or a list empty) until it is confirmed: whatever depends on it stays hidden. */
export type Link = { label: string; href: string; /** A logo in src/assets/brands, or 'logo' for the truck's own. */ icon?: string };
/** Hours on the 24-hour clock; 24 is midnight. */
export type Hours = { from: Day; to: Day; open: number; close: number };
/** The video next to the story: src/assets/video/mahmoud.mp4. `by` is credited under it; `oldPrices` adds a pointer to the menu. */
export type Film = { by: string | null; length: string; oldPrices: boolean };
export type Site = {
  name: string; tagline: string;
  /** A few sentences about the founder, on the home page. */
  story: string | null;
  film: Film | null;
  /** Where the truck parks: shown on every page and used for directions. */
  address: string | null;
  /** Nearest subway, in a few words. */
  subway: string | null;
  /** The business's name on Google Maps, so directions open its own listing. */
  mapsName: string;
  /** Lettered on the truck's own door. Not used for directions: it may be the registered base rather than the pitch. */
  registeredAddress: string | null;
  /** Orders and catering. Adds the "Call to order" button. */
  phone: string | null;
  hours: Hours[];
  /** Online ordering, best one for the truck first. Links carry no tracking codes: Google's would credit these orders to Google. */
  delivery: Link[];
  /** Names as painted on the truck's door. Yelp's has changed since; `profiles` has the working links. */
  social: { instagram: string; facebook: string; yelp: string };
  profiles: Link[];
  menuPath: string | null;
  visitPath: string | null;
};

export const site: Site = {
  name: 'Mahmoud’s Corner',
  tagline: 'Egyptian-style halal over rice, on the corner since 1983.',
  story: 'Mahmoud Saber came to New York from Egypt with a dream to build a business for his family. He has been serving halal street food since 1983, and his is still the face on the truck.',
  // The maker's name is on the microphone. It was filmed when platters were $11.
  film: { by: 'Bandana', length: '1:21', oldPrices: true },
  address: '34th Ave & Steinway St, Astoria, NY 11103',
  subway: 'Steinway St station, right at the corner. R train, and the M on weekdays.',
  mapsName: "Mahmoud's Corner Halal Food Cart",
  registeredAddress: '31-30 60th Street, Woodside, NY 11377',
  phone: '(917) 295-2281',
  hours: [{ from: 'Monday', to: 'Saturday', open: 11, close: 24 }, { from: 'Sunday', to: 'Sunday', open: 11, close: 21 }],
  delivery: [
    { label: 'Our own page', icon: 'logo', href: 'https://mahmoudcornerhalalfoodtruck.dine.online/locations/1717203?fulfillment=delivery' },
    { label: 'Uber Eats', icon: 'ubereats', href: 'https://www.ubereats.com/store/mahmouds-corner-halal-food-cart/i9Ld24ncRsuJoze69oUYlQ' },
    { label: 'Seamless', icon: 'seamless', href: 'https://www.seamless.com/menu/mahmoud-corner-halal-food-truck-32-90-steinway-st-astoria/1717203' },
    { label: 'Postmates', icon: 'postmates', href: 'https://postmates.com/store/mahmouds-corner-halal-food-cart/i9Ld24ncRsuJoze69oUYlQ' },
  ],
  social: { instagram: 'Halal_on_34th', facebook: '34HalalFood', yelp: 'Halal-Food-Cart-Astoria' },
  profiles: [
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/halal_on_34th/' },
    { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/34halalfood' },
    { label: 'Yelp', icon: 'yelp', href: 'https://www.yelp.com/biz/mahmouds-corner-astoria' },
  ],
  menuPath: at('/menu/'),
  visitPath: at('/visit/'),
};

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export type Day = (typeof WEEK)[number];
const clock = (h: number) => (h % 24 === 0 ? 'midnight' : h === 12 ? 'noon' : `${h % 12} ${h < 12 ? 'AM' : 'PM'}`);
/** [{ days: 'Monday to Saturday', time: '11 AM to midnight' }, …] */
export const openingTimes = (s: Site) => s.hours.map(h => ({ days: h.from === h.to ? h.from : `${h.from} to ${h.to}`, time: `${clock(h.open)} to ${clock(h.close)}` }));

/** Lets an address wrap only after a comma, so a street or a ZIP code never splits. */
export const unbroken = (address: string) => address.split(', ').map(p => p.replace(/ /g, '\u00a0')).join(', ');

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`;
export const mapHref = (s: Site) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([s.mapsName, s.address].filter(Boolean).join(', '))}`;

export type Action = Link & { primary: boolean };
/** The buttons each page offers, most useful first. */
export function actions(s: Site, page: 'home' | 'menu' | 'visit' = 'home'): Action[] {
  const menu = s.menuPath && { label: 'See the menu', href: s.menuPath };
  const delivery = s.menuPath && s.delivery.length > 0 && { label: 'Get delivery', href: `${s.menuPath}#delivery` };
  const find = { label: 'Find the truck', href: s.visitPath ?? mapHref(s) }, directions = { label: 'Get directions', href: mapHref(s) };
  const call = s.phone && { label: 'Call to order', href: telHref(s.phone) };
  const lists: Record<typeof page, (Link | '' | false | null)[]> = { home: [menu, delivery, find, call], menu: [call, delivery], visit: [directions, call] };
  return lists[page].filter((x): x is Link => !!x).map((a, i) => ({ ...a, primary: i === 0 }));
}

/** What search engines and maps read about the truck (schema.org). */
export const business = (s: Site) => {
  const [streetAddress, addressLocality, region = ''] = s.address?.split(', ') ?? [], [addressRegion, postalCode] = region.split(' ');
  const hh = (h: number) => `${String(h % 24).padStart(2, '0')}:00`;
  return {
    '@context': 'https://schema.org', '@type': 'FoodEstablishment', name: s.name, description: s.tagline, servesCuisine: ['Egyptian', 'Halal'],
    ...(s.phone && { telephone: `+1${s.phone.replace(/\D/g, '')}` }),
    ...(s.address && { address: { '@type': 'PostalAddress', streetAddress, addressLocality, addressRegion, postalCode, addressCountry: 'US' } }),
    ...(s.hours.length && { openingHoursSpecification: s.hours.map(h => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: WEEK.slice(WEEK.indexOf(h.from), WEEK.indexOf(h.to) + 1), opens: hh(h.open), closes: hh(h.close) })) }),
    ...(s.profiles.length && { sameAs: s.profiles.map(p => p.href) }),
  };
};
