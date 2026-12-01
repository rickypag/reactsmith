import { DEFAULT_COMPONENT_TYPES, UNKNOWN_FOLDER_POLICIES } from '../../../shared/config/defaults.js';
import { IssueError } from '../../../shared/issues.js';
import { askChoice } from '../ask/ask-choice.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { unknownFoldersQuestion, unknownFoldersRequired } from './folders-messages.js';

const DEFAULT_POLICY = 'error';

/** What check does with a folder outside the structure. */
export async function decideUnknownFolders(context: InitContext): Promise<void> {
  const current = context.values.unknownFolders;
  const isCurrentWrong = context.issues.unknownFolders !== undefined;

  const policy = await askChoice(context.options, {
    choices: UNKNOWN_FOLDER_POLICIES,
    current,
    detected: undefined,
    fallback: DEFAULT_POLICY,
    isCurrentWrong,
    question: () => unknownFoldersQuestion(isCurrentWrong),
  });

  if (!policy) throw new IssueError(unknownFoldersRequired());

  if (current !== undefined || isCurrentWrong || policy !== DEFAULT_POLICY) context.updates.unknownFolders = policy;

  rebuildConfig(context);
}

/** Writes out the types of shared components, so the team sees them and can change them. */
export function recordComponentTypes({ values, issues, updates }: InitContext): void {
  // A wrong value is the team's to fix: it is not replaced.
  if (values.componentTypes !== undefined || issues.componentTypes) return;

  updates.componentTypes = Object.fromEntries(Object.entries(DEFAULT_COMPONENT_TYPES).map(([group, types]) => [group, [...types]]));
}
