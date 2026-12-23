/** Puts the site's folder in front of a path. The folder is "/" on its own domain and "/mahmouds-corner" on GitHub Pages. */
export const at = (path: string) => `${(import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '')}${path}`;
