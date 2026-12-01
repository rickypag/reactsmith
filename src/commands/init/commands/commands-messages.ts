import { CONFIG_FILE } from '../../../shared/config/defaults.js';
import type { Issue } from '../../../shared/issues.js';

export type CommandsChoice = 'check-only' | 'commands';

/** How to ask whether to use the commands. */
export function commandsQuestion(_current: CommandsChoice | undefined, _detected: CommandsChoice | undefined, isCurrentWrong: boolean): string {
  const question = 'Do you want ReactSmith\'s commands to build and change your project, or only check it? Without the commands, init changes none of your code.';

  return isCurrentWrong ? `The "commands" in your config is not supported. ${question}` : question;
}

/** Why init stops on a wrong value when it can't ask for another. */
export function commandsRequired(): Issue {
  return {
    severity: 'error',
    code: 'config-invalid',
    path: CONFIG_FILE,
    message: `"commands" in ${CONFIG_FILE} is not supported.`,
    hint: `Set "commands" to true or false, or run init in a terminal to choose.`,
  };
}
