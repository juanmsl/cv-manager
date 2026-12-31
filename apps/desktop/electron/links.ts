// Navigation rules: the window only ever shows the app. Links open in the browser.
const EXTERNAL = new Set(['http:', 'https:', 'mailto:']);

function parse(url: string) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/** Can this link be handed to the system? Only web and mail links: never file:, javascript: or custom schemes. */
export const isExternal = (url: string) => EXTERNAL.has(parse(url)?.protocol ?? '');

/** Is `url` the app's own page (a reload)? `appUrl` is the page the window was opened with. */
export function isAppPage(url: string, appUrl: string) {
  const a = parse(url);
  const b = parse(appUrl);
  if (!a || !b) return false;
  return a.protocol === b.protocol && a.host === b.host && a.pathname === b.pathname;
}
