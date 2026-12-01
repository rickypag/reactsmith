import { IssueError } from '../../issues.js';
import { CONFIG_FILE, TOOL_NAME } from '../defaults.js';
import type { ConfigFile } from '../read/types.js';
import type { ResolvedConfig } from '../types.js';
import { assertValidValues } from './assert-valid-values.js';

/**
 * What commands need before they change anything: a config file with no wrong values, and the commands enabled.
 * Returns it merged with the defaults, or throws an IssueError.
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

  const config = assertValidValues(file.values);

  if (!config.commands) {
    throw new IssueError({
      severity: 'error',
      code: 'commands-disabled',
      path: CONFIG_FILE,
      message: 'The commands are not enabled in this project: ReactSmith only checks it.',
      hint: `Run "${TOOL_NAME} init" and choose the commands, or set "commands": true in ${CONFIG_FILE}.`,
    });
  }

  return config;
}
