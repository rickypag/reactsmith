import { CONFIG_FILE, FRAMEWORKS } from '../../../shared/config/defaults.js';
import type { Framework } from '../../../shared/config/types.js';
import type { Issue } from '../../../shared/issues.js';

/** How to ask for the framework, given what the config says, what was detected, and whether the config is wrong. */
export function frameworkQuestion(current: Framework | undefined, detected: Framework | undefined, isCurrentWrong: boolean): string {
  if (isCurrentWrong) return 'The framework in your config is not supported. Choose one of these:';

  if (current && detected && current !== detected) {
    return `We detected ${detected}, but your config says ${current}. Which one is right?`;
  }

  return 'Which framework does the project use?';
}

const CHOICES = FRAMEWORKS.map((framework) => `"${framework}"`).join(' or ');

/** Why init stops when it needs a framework and can't ask for it. */
export function frameworkRequired(isCurrentWrong: boolean): Issue {
  const problem = isCurrentWrong
    ? { code: 'config-invalid', message: `The framework in ${CONFIG_FILE} is not supported.` }
    : { code: 'framework-required', message: 'No framework found: package.json has neither Vite nor Next.js.' };

  return {
    severity: 'error',
    path: CONFIG_FILE,
    hint: `Set "framework" in ${CONFIG_FILE} to ${CHOICES}, or run init in a terminal to choose.`,
    ...problem,
  };
}
