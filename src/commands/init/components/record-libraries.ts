import { planI18nDetection } from '../../../shared/i18n/detect.js';
import { detectIcons } from '../../../shared/icons/library.js';
import { detectLayoutComponents } from '../../../shared/layout/detect.js';
import type { InitContext } from '../types.js';

/**
 * Records the libraries the project uses, as the config doesn't say them yet: not asked, since the package.json says
 * them. What the config already sets stays as it is.
 */
export async function recordLibraries(context: InitContext): Promise<void> {
  const { changes, values, updates } = context;

  if (values.layoutComponents === undefined) {
    const layoutComponents = await detectLayoutComponents(changes.root);

    if (layoutComponents) updates.layoutComponents = layoutComponents;
  }

  if (values.icons === undefined) {
    const icons = await detectIcons(changes.root);

    if (icons) updates.icons = icons;
  }

  const i18n = await planI18nDetection(changes, context.config);

  if (i18n) updates.i18n = i18n;
}
