import { assertValidValues } from '../../../shared/config/validate/assert-valid-values.js';
import { isNext } from '../../../shared/framework/is-next.js';
import { IssueError } from '../../../shared/issues.js';
import { askChoice } from '../ask/ask-choice.js';
import type { InitContext } from '../types.js';
import { detectRouter } from './detect-router.js';
import { currentRouter, ROUTER_CHOICES, routerConfig } from './router-choice.js';
import { routerQuestion, routerRequired } from './router-messages.js';
import { reportNextRouter, reportRouterPackage } from './router-reports.js';

/** Routing, which is optional: React Router or none. */
export async function initRouting(context: InitContext): Promise<void> {
  const { options, values, issues } = context;
  const detection = await detectRouter(context.changes.root);

  if (isNext(context.config)) {
    reportNextRouter(context, detection);

    return;
  }

  const choice = await askChoice(options, {
    choices: ROUTER_CHOICES,
    current: currentRouter(values),
    detected: detection.status === 'found' ? 'react-router' : undefined,
    fallback: 'none',
    isCurrentWrong: issues.router !== undefined,
    question: routerQuestion,
  });

  // Only a wrong value with nobody to ask has no answer: it would make the commands fail.
  if (!choice) throw new IssueError(routerRequired());

  await reportRouterPackage(context, choice, detection);

  context.updates.router = routerConfig(choice, values);
  context.config = assertValidValues({ ...values, ...context.updates });
}
