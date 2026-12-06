import { CONFIG_FILE } from '../../../shared/config/defaults.js';
import { readConfig } from '../../../shared/config/read/read-config.js';
import type { ConfigFile } from '../../../shared/config/read/types.js';
import { applyDefaults } from '../../../shared/config/apply-defaults/apply-defaults.js';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import { allIssues } from '../../../shared/config/validate/helpers/all-issues.js';
import { validateConfig } from '../../../shared/config/validate/validate-config.js';
import { hasErrors, IssueError, type Issue } from '../../../shared/issues.js';

export interface CheckConfig {
  found: boolean;

  /** Undefined when the file is wrong or corrupted: the rules don't run. */
  config?: ResolvedConfig;

  issues: Issue[];
}

const MISSING: Issue = {
  severity: 'warning',
  code: 'config-missing',
  path: CONFIG_FILE,
  message: `No ${CONFIG_FILE} found, using the default structure.`,
  hint: `Create ${CONFIG_FILE} in the project root to customize it.`,
};

/** The config the check runs with. Unlike a command, check runs without a file, and reports a bad one. */
export async function readCheckConfig(root: string): Promise<CheckConfig> {
  let file: ConfigFile | undefined;

  try {
    file = await readConfig(root);
  } catch (error) {
    if (!(error instanceof IssueError)) throw error;

    return { found: true, issues: error.issues };
  }

  const validation = validateConfig(file?.values ?? {});
  const issues = allIssues(validation.issues);
  const config = hasErrors(issues) ? undefined : applyDefaults(validation.values);

  return { found: file !== undefined, config, issues: file ? issues : [MISSING, ...issues] };
}
