import { hasErrors } from '../../../issues.js';
import type { ConfigIssues } from '../types.js';

/** Whether a key has an error. A warning doesn't make its value unusable. */
export function hasKeyErrors(issues: ConfigIssues, key: string): boolean {
  return hasErrors(issues[key] ?? []);
}
