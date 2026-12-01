import { FRAMEWORKS } from '../../../shared/config/defaults.js';
import { assertValidValues } from '../../../shared/config/validate/assert-valid-values.js';
import { IssueError } from '../../../shared/issues.js';
import { askChoice } from '../ask/ask-choice.js';
import type { InitContext } from '../types.js';
import { detectFramework } from './detect-framework.js';
import { frameworkQuestion, frameworkRequired } from './framework-messages.js';

/** Next.js or Vite: the first decision, since it shapes the defaults of every other step. */
export async function initFramework(context: InitContext): Promise<void> {
  const { options, values, issues } = context;
  const isCurrentWrong = issues.framework !== undefined;

  const framework = await askChoice(options, {
    choices: FRAMEWORKS,
    current: values.framework,
    detected: await detectFramework(context.changes.root),
    isCurrentWrong,
    question: frameworkQuestion,
  });

  if (!framework) throw new IssueError(frameworkRequired(isCurrentWrong));

  context.updates.framework = framework;

  // The framework changes the defaults: a Next app's app folder is the shell.
  context.config = assertValidValues({ ...values, framework });
}
