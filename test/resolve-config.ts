import { applyDefaults } from '../src/shared/config/apply-defaults/apply-defaults.js';
import type { ResolvedConfig } from '../src/shared/config/types.js';
import { allIssues } from '../src/shared/config/validate/helpers/all-issues.js';
import { validateConfig } from '../src/shared/config/validate/validate-config.js';
import { hasErrors, type Issue } from '../src/shared/issues.js';

/** Both steps in one, for the tests: the issues of the values, and without errors the complete config. */
export function resolveConfig(values: unknown): { config?: ResolvedConfig; issues: Issue[] } {
  const validation = validateConfig(values as Record<string, unknown>);
  const issues = allIssues(validation.issues);

  return { config: hasErrors(issues) ? undefined : applyDefaults(validation.values), issues };
}
