import { hasErrors, IssueError } from '../../issues.js';
import { applyDefaults } from '../apply-defaults/apply-defaults.js';
import type { ResolvedConfig } from '../types.js';
import { allIssues } from './helpers/all-issues.js';
import { validateConfig } from './validate-config.js';

/** The values merged with the defaults. Throws an IssueError when one is wrong. */
export function assertValidValues(values: Record<string, unknown>): ResolvedConfig {
  const validation = validateConfig(values);
  const issues = allIssues(validation.issues);

  if (hasErrors(issues)) throw new IssueError(issues);

  return applyDefaults(validation.values);
}
