import { planNextRootLayout } from '../../../shared/app/next-layout.js';
import { planAppComponent } from '../../../shared/app/starter.js';
import { isNext } from '../../../shared/framework/is-next.js';
import { planI18nDetection } from '../../../shared/i18n/detect.js';
import { planIconsDetection } from '../../../shared/icons/library.js';
import { planLayoutDetection } from '../../../shared/layout/detect.js';
import { planAppRouterCreate } from '../../../shared/routes/app-router.js';
import type { planGlobalStyles } from '../../../shared/styles/global.js';
import type { InitContext } from '../types.js';

/** What the folders hold and how components work: the libraries they use, the app router, and the App component. */
export async function initComponents(context: InitContext, globalStyles: Awaited<ReturnType<typeof planGlobalStyles>>): Promise<void> {
  const { changes, updates } = context;

  const layoutComponents = await planLayoutDetection(changes);
  if (layoutComponents) updates.layoutComponents = layoutComponents;

  const icons = await planIconsDetection(changes);
  if (icons) updates.icons = icons;

  const i18n = await planI18nDetection(changes, context.config);
  if (i18n) updates.i18n = i18n;

  // The files the commands build on.
  if (!context.config.commands) return;

  await planAppRouterCreate(changes, context.config);

  if (isNext(context.config)) await planNextRootLayout(changes, context.config, globalStyles);
  else await planAppComponent(changes, context.config, updates.appFiles!, globalStyles);
}
