import { IssueError } from '../../issues.js';
import { CONFIG_FILE, TOOL_NAME } from '../defaults.js';
import type { ConfigFile } from '../read/types.js';
import type { ResolvedConfig } from '../types.js';
import { assertValidValues } from './assert-valid-values.js';

/**
 * What commands need before they change anything: a config file with no wrong values. Returns it merged with the
 * defaults, or throws an IssueError.
 */
export function assertValidConfig(file: ConfigFile | undefined): ResolvedConfig {
  if (!file) {
    throw new IssueError({
      severity: 'error',
      code: 'config-missing',
      path: CONFIG_FILE,
      message: `No ${CONFIG_FILE} found.`,
      hint: `Run "${TOOL_NAME} init" to set up the project.`,
    });
  }

  return assertValidValues(file.values);
}
