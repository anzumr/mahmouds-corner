/** Every fact about the business lives here. Leave a value null until it is confirmed: whatever depends on it stays hidden. */
export type Site = {
  name: string; tagline: string;
  /** Where the truck parks. Used for directions once set. Public listings disagree, so it is not filled in. */
  address: string | null;
  /** Lettered on the truck's own door. Not used for directions: it may be the registered base rather than the pitch. */
  registeredAddress: string | null;
  /** The pick-up order line, as painted on the truck. Adds the "Call to order" button. */
  phone: string | null;
  /** Names as painted on the truck's door. */
  social: { instagram: string; facebook: string; yelp: string };
  /** Path of the menu page. The "See the menu" button appears once set. */
  menuPath: string | null;
  /** What the map searches for while there is no confirmed address. */
  mapsSearch: string;
};

export const site: Site = {
  name: 'Mahmoud’s Corner',
  tagline: 'Egyptian-style halal over rice, on the corner since 1983.',
  address: null,
  registeredAddress: '31-30 60th Street, Woodside, NY 11377',
  phone: '(917) 295-2281',
  social: { instagram: 'Halal_on_34th', facebook: '34HalalFood', yelp: 'Halal-Food-Cart-Astoria' },
  menuPath: '/menu/',
  mapsSearch: "Mahmoud's Corner halal food truck, Astoria NY",
};

export type Action = { label: string; href: string; primary: boolean };

export function actions(s: Site): Action[] {
  const list = [
    ...(s.menuPath ? [{ label: 'See the menu', href: s.menuPath }] : []),
    { label: 'Find the truck', href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address ?? s.mapsSearch)}` },
    ...(s.phone ? [{ label: 'Call to order', href: `tel:+1${s.phone.replace(/\D/g, '')}` }] : []),
  ];
  return list.map((a, i) => ({ ...a, primary: i === 0 }));
}
