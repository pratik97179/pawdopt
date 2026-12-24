const SEEN_KEY = "pawdopt-visit";

/** Set on the root element when the page continues a visit, so the splash stays away. */
export const VISITING_ATTRIBUTE = "data-visiting";

/**
 * Runs before the first paint. A visit starts when a tab first opens the site
 * or is refreshed; any other full page load (back from Google, a new release,
 * a hard link) continues it.
 */
export const VISIT_SCRIPT = `try{var n=performance.getEntriesByType("navigation")[0];if(sessionStorage.getItem("${SEEN_KEY}")&&(!n||n.type!=="reload"))document.documentElement.setAttribute("${VISITING_ATTRIBUTE}","");sessionStorage.setItem("${SEEN_KEY}","1")}catch(e){}`;

/** @returns whether this page load continues a visit that has already had its splash */
export const isVisiting = () =>
  document.documentElement.hasAttribute(VISITING_ATTRIBUTE);
