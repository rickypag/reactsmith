import { planConfigUpdate } from '../../../shared/config/write.js';
import { hasErrors, IssueError } from '../../../shared/issues.js';
import { checkStructure } from '../../../shared/structure/check.js';
import type { ChangeAction } from '../../../core/result.js';
import type { InitContext, InitOptions, InitResult } from '../types.js';

/** The result when a step can't go on: what was planned so far, none of it applied, and why it stopped. */
export function stoppedResult(options: InitOptions, actions: ChangeAction[], error: unknown): InitResult {
  if (!(error instanceof IssueError)) throw error;

  return { ok: false, dryRun: options.dryRun ?? false, actions, issues: error.issues };
}

/** Writes the config, applies the planned changes and checks the project. A dry run only reports the changes. */
export async function finishInit({ options, changes, updates, notes }: InitContext): Promise<InitResult> {
  const dryRun = options.dryRun ?? false;

  await planConfigUpdate(changes, updates);

  if (dryRun) return { ok: true, dryRun, actions: changes.actions, issues: notes };

  await changes.apply();
  const { issues } = await checkStructure(changes.root);

  return { ok: !hasErrors(issues), dryRun, actions: changes.actions, issues: [...notes, ...issues] };
}
