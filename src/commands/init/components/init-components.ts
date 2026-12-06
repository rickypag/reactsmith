import { planNextRootLayout } from '../../../shared/app/next-layout.js';
import { planAppComponent } from '../../../shared/app/starter.js';
import { isNext } from '../../../shared/framework/is-next.js';
import { planAppRouterCreate } from '../../../shared/routes/app-router.js';
import type { planGlobalStyles } from '../../../shared/styles/global.js';
import type { InitContext } from '../types.js';
import { recordLibraries } from './record-libraries.js';

/** What the folders hold and how components work: the libraries they use, the app router, and the App component. */
export async function initComponents(context: InitContext, globalStyles: Awaited<ReturnType<typeof planGlobalStyles>>): Promise<void> {
  await recordLibraries(context);

  // The files the commands build on.
  if (!context.config.commands) return;

  await planAppRouterCreate(context.changes, context.config);

  if (isNext(context.config)) await planNextRootLayout(context.changes, context.config, globalStyles);
  else await planAppComponent(context.changes, context.config, context.updates.appFiles!, globalStyles);
}
