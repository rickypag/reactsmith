import type { ResolvedConfig } from '../../../shared/config/types.js';
import type { Issue } from '../../../shared/issues.js';
import { findFeatureCycles, type FeatureGraph } from '../../../shared/structure/cycles.js';

/** Features that import each other in a loop: a design error, since both need something that belongs in a third place. */
export function cycleIssues(config: ResolvedConfig, graph: FeatureGraph): Issue[] {
  return findFeatureCycles(graph).map((loop) => ({
    severity: 'error',
    code: 'feature-cycle',
    path: config.tree.features.path,
    message: `Features import each other in a loop: ${loop.join(' → ')}.`,
    hint: 'A loop means something both need is defined in each. Extract it into the shared components or a separate feature, so the loop disappears.',
  }));
}
