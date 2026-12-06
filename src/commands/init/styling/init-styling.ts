import type { InitContext } from '../types.js';
import { decideStyling } from './decide-styling.js';
import { initGlobalStylesheet } from './init-global-stylesheet.js';
import { initSharedStyles } from './init-shared-styles.js';
import { initTheme } from './init-theme.js';
import { initStyleLibrary } from './style-library.js';

/**
 * Styling: whether it is checked and where styles are written, the global stylesheet, the design values it shares and the theme, then what the commands need to
 * write them. Returns the
 * global styles it planned, which the App component imports.
 */
export async function initStyling(context: InitContext) {
  await decideStyling(context);

  const isGlobalNew = await initGlobalStylesheet(context);

  await initSharedStyles(context, isGlobalNew);

  await initTheme(context);

  return initStyleLibrary(context);
}
