import { CONFIG_FILE } from '../../../shared/config/defaults.js';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import { isNext } from '../../../shared/framework/is-next.js';
import { IssueError, type Issue } from '../../../shared/issues.js';
import { findRootAppFiles, srcMissingIssue } from '../../../shared/structure/app-files.js';

/** ReactSmith works in srcDir, so a Next app keeps its code there: in src/app, not in app/ at the root. */
function nextSrcMissingIssue(config: ResolvedConfig): Issue {
  return {
    ...srcMissingIssue(config),
    hint: `Keep the Next.js app in ${config.srcDir}/ ("create-next-app --src-dir", or move app/ into ${config.srcDir}/app/), or set "srcDir" in ${CONFIG_FILE}.`,
  };
}

/** The App files at the top of srcDir. Stops init without a srcDir, with the hint that fits the framework. */
export async function readRootAppFiles(root: string, config: ResolvedConfig): Promise<string[]> {
  return findRootAppFiles(root, config).catch((error: unknown) => {
    throw isNext(config) && error instanceof IssueError ? new IssueError(nextSrcMissingIssue(config)) : error;
  });
}
