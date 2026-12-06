import { isInLib } from '../../../shared/structure/lib.js';
import type { CheckContext, CheckResult } from '../types.js';

/** What the check found: without the lib folder's files, which ReactSmith doesn't manage. */
export function finishCheck({ root, configFound, config, issues }: CheckContext): CheckResult {
  if (!config) return { root, configFound, issues };

  return { root, configFound, issues: issues.filter((issue) => !issue.path || !isInLib(config, issue.path)) };
}
