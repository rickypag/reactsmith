import type { Issue } from '../../../issues.js';
import type { ConfigIssues } from '../types.js';

/** Every issue, as one list. */
export function allIssues(issues: ConfigIssues): Issue[] {
  return Object.values(issues).flat();
}
