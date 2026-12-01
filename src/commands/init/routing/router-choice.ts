import { REACT_ROUTER_VERSIONS, ROUTER_MODES } from '../../../shared/config/defaults.js';
import type { RouterConfig, UserConfig } from '../../../shared/config/types.js';

export const ROUTER_CHOICES = ['react-router', 'none'] as const;

export type RouterChoice = (typeof ROUTER_CHOICES)[number];

/** What the config says about the router: null is "none", and no key says nothing. */
export function currentRouter({ router }: Partial<UserConfig>): RouterChoice | undefined {
  if (router === undefined) return undefined;

  return router === null ? 'none' : router.library;
}

/** What to write for a choice: the config's router when it is kept, else the supported one. null is "none". */
export function routerConfig(choice: RouterChoice, { router }: Partial<UserConfig>): RouterConfig | null {
  if (choice === 'none') return null;

  return router ?? { library: choice, version: REACT_ROUTER_VERSIONS.at(-1)!, mode: ROUTER_MODES[0] };
}
