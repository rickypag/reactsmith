import { CONFIG_FILE, REACT_ROUTER_VERSIONS, TOOL_NAME } from '../../../shared/config/defaults.js';
import { detectPackageManager, installCommand } from '../../../shared/dependencies.js';
import type { InitContext } from '../types.js';
import type { RouterDetection } from './detect-router.js';
import type { RouterChoice } from './router-choice.js';

/**
 * Next.js routes the pages from its app folder, so there is nothing to ask: reported as a skipped step. A router
 * that is installed or in the config stays, with a warning: it is unused.
 */
export function reportNextRouter({ changes, values, notes }: InitContext, detection: RouterDetection): void {
  changes.skip('package.json', 'Next.js project: Next routes the pages from its app folder, so ReactSmith sets up no router and checks no routing');

  if (detection.status === 'missing' && !values.router) return;

  notes.push({
    severity: 'warning',
    code: 'router-ignored',
    path: values.router ? CONFIG_FILE : 'package.json',
    message: 'A router is installed or configured, but Next.js routes the pages itself: it is ignored.',
    hint: 'Remove it if you don\'t use it.',
  });
}

/** What to do about the package: install React Router when chosen without it, or how to get it when not chosen. */
export async function reportRouterPackage({ changes }: InitContext, choice: RouterChoice, detection: RouterDetection): Promise<void> {
  if (detection.status === 'found') return;

  if (detection.status === 'framework-mode') {
    changes.skip('package.json', `React Router framework mode is not supported yet (only data mode): routing is not configured and not checked`);

    return;
  }

  const manager = await detectPackageManager(changes.root);
  const latest = REACT_ROUTER_VERSIONS.at(-1);
  const missing = detection.status === 'missing';
  const command = installCommand(manager, missing ? 'react-router' : `react-router@${latest}`);

  if (choice === 'react-router') {
    changes.todo('package.json', `${missing ? 'install' : 'upgrade'} React Router: "${command}"`);

    return;
  }

  const message = missing
    ? `React Router not found, routing not configured. To use routing, run "${command}"`
    : `${detection.reason}, routing not configured. To upgrade, run "${command}"`;

  changes.skip('package.json', `${message}, then "${TOOL_NAME} init" again`);
}
