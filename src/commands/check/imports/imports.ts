import type { ResolvedConfig } from '../../../shared/config/types.js';
import type { Issue } from '../../../shared/issues.js';
import { scanImports } from '../../../shared/structure/imports.js';
import { cycleIssues } from './cycle-issues.js';

/**
 * Imports: what each file of srcDir may import. Dependencies go one way (shared folders → features → app). A unit
 * (component, view, layout, code folder) is a black box, reached only through its entry point, and a feature only
 * through its public API. The components of a view are private to it: no file outside the view imports them. Views and
 * layouts are loaded only by routes. Features never import each other in a loop, which is an error: what both need
 * belongs in a third place. Tests, stories and the testing folder are exempt. Not this rule's: whether a feature is
 * used (features).
 */
export async function checkImports(root: string, config: ResolvedConfig): Promise<Issue[]> {
  const scan = await scanImports(root, config);
  return [...scan.issues, ...cycleIssues(config, scan.graph)];
}
