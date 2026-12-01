import { CONFIG_FILE } from '../../../shared/config/defaults.js';
import type { Issue } from '../../../shared/issues.js';
import type { RouterChoice } from './router-choice.js';

/** How to ask for the router, given what the config says, what was detected, and whether the config is wrong. */
export function routerQuestion(current: RouterChoice | undefined, detected: RouterChoice | undefined, isCurrentWrong: boolean): string {
  if (isCurrentWrong) return 'The router in your config is not supported. Choose one of these:';

  if (current && detected && current !== detected) {
    return `We detected ${detected}, but your config says ${current}. Which one is right?`;
  }

  return 'Which router does the project use?';
}

/** Why init stops on a wrong router when it can't ask for another. */
export function routerRequired(): Issue {
  return {
    severity: 'error',
    code: 'config-invalid',
    path: CONFIG_FILE,
    message: `The router in ${CONFIG_FILE} is not supported.`,
    hint: `Set "router" in ${CONFIG_FILE} to null for no router, or run init in a terminal to choose.`,
  };
}
