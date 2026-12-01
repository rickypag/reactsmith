import { resolveAlias } from '../../apply-defaults/normalize.js';
import { validateAlias } from '../project/alias.js';
import type { ConfigIssues } from '../types.js';
import { validateElementMap } from './element-map.js';
import { validateImports } from './imports.js';
import { validateRouter } from './router.js';
import { validateViewSuffix } from './view-suffix.js';

/** What the folders hold and how components work: routing, imports, view names and what each element may hold. */
export function validateComponents(values: Record<string, unknown>): ConfigIssues {
  // The element maps may name paths with the alias, unless it is wrong.
  const alias = validateAlias(values.alias).length ? undefined : resolveAlias(values.alias);

  return {
    router: validateRouter(values.router),
    imports: validateImports(values.imports),
    viewSuffix: validateViewSuffix(values.viewSuffix),
    layoutComponents: validateElementMap(values.layoutComponents, 'layoutComponents', alias),
    textComponents: validateElementMap(values.textComponents, 'textComponents', alias),
    interactiveComponents: validateElementMap(values.interactiveComponents, 'interactiveComponents', alias),
  };
}
