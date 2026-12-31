// Navigation rules: the window only ever shows the app. Links open in the browser.
const EXTERNAL = new Set(['http:', 'https:', 'mailto:']);

function parse(url) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/** Can this link be handed to the system? Only web and mail links: never file:, javascript: or custom schemes. */
const isExternal = (url) => EXTERNAL.has(parse(url)?.protocol);

/** Is `url` the app's own page (a reload)? `appUrl` is the page the window was opened with. */
function isAppPage(url, appUrl) {
  const a = parse(url);
  const b = parse(appUrl);
  return Boolean(a && b) && a.protocol === b.protocol && a.host === b.host && a.pathname === b.pathname;
}

module.exports = { isExternal, isAppPage };
