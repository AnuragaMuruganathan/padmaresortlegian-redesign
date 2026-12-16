let go: () => void = () => {};
/** Settles while the opening curtain falls, or at once when there is no intro. */
export const opened = new Promise<void>((r) => { go = r; });
export const openPage = () => go();

/** Runs before first paint. Links to a section and visitors who prefer less motion go straight to the page. */
export const INTRO_SCRIPT = `if(!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro")`;
