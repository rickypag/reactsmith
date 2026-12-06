import { REACT_ROUTER_VERSIONS } from '../../../shared/config/defaults.js';
import type { RouterConfig } from '../../../shared/config/types.js';
import { dependencyMajor } from '../../../shared/dependencies.js';

export type RouterDetection =
  | { status: 'found'; router: RouterConfig }
  | { status: 'missing' }
  | { status: 'framework-mode' }
  | { status: 'unsupported'; reason: string };

/**
 * Finds the router the project depends on. React Router 7 ships both "react-router" and
 * the compatibility package "react-router-dom"; either one counts.
 * Data mode is the only supported mode for now, so it is the one recorded. A project with React Router's own
 * dev tools (@react-router/dev) uses framework mode, which routes from a routes file and creates no router in code.
 */
export async function detectRouter(root: string): Promise<RouterDetection> {
  const version = (await dependencyMajor(root, 'react-router')) ?? (await dependencyMajor(root, 'react-router-dom'));
  if (version === undefined) return { status: 'missing' };

  if (!(REACT_ROUTER_VERSIONS as readonly number[]).includes(version)) {
    return {
      status: 'unsupported',
      reason: `React Router ${version} is not supported yet (supported: ${REACT_ROUTER_VERSIONS.join(', ')})`,
    };
  }

  if ((await dependencyMajor(root, '@react-router/dev')) !== undefined) return { status: 'framework-mode' };

  return { status: 'found', router: { library: 'react-router', version, mode: 'data' } };
}
