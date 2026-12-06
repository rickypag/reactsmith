import type { CheckContext, Rule } from '../types.js';

/** Runs a rule on the project, adding what it reports to the context's issues. Nothing runs without a config. */
export async function runRule(context: CheckContext, rule: Rule): Promise<void> {
  if (!context.config) return;

  context.issues.push(...(await rule(context.root, context.config)));
}
