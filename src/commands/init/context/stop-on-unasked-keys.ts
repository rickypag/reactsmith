import { CONFIG_FILE } from '../../../shared/config/defaults.js';
import type { ConfigIssues } from '../../../shared/config/validate/types.js';
import { IssueError, type Issue } from '../../../shared/issues.js';

/** The keys a question can replace: a wrong value there is chosen again. */
const ASKED_KEYS = ['framework', 'router', 'srcDir', 'appFiles', 'unknownFolders', 'styling'];

const FIX = `Fix it in ${CONFIG_FILE}, then run init again.`;

/** Init has no question for the other keys, so a wrong value there stops it before anything is asked or changed. */
export function stopOnUnaskedKeys(issues: ConfigIssues): void {
  const errors: Issue[] = Object.entries(issues)
    .filter(([key]) => !ASKED_KEYS.includes(key))
    .flatMap(([, found]) => found.filter((issue) => issue.severity === 'error'));

  if (errors.length === 0) return;

  throw new IssueError(errors.map((issue) => ({ ...issue, hint: issue.hint ? `${issue.hint} ${FIX}` : FIX })));
}
