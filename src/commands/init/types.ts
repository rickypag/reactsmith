import type { Select } from '../../core/command.js';
import type { CommandResult } from '../../core/result.js';
import type { ChangeSet } from '../../shared/changes.js';
import type { AppFilesLocation, ResolvedConfig, StyleLibrary, UserConfig } from '../../shared/config/types.js';
import type { ConfigIssues } from '../../shared/config/validate/types.js';
import type { Issue } from '../../shared/issues.js';

export interface InitOptions {
  /** Where the app lives, given in advance: the question is not asked. */
  appFiles?: AppFilesLocation;

  /** Accept the defaults instead of asking. */
  yes?: boolean;

  /** Plan the changes without writing anything. */
  dryRun?: boolean;

  /** Enable the commands, without asking. */
  commands?: boolean;

  /** Leave out the skill for Claude Code. */
  noSkills?: boolean;

  /** How the commands write styles; asked when Tailwind is installed and this is not given. */
  styles?: StyleLibrary;

  /** Asks a yes/no question. Omitted when prompting is not possible. */
  confirm?: (question: string) => Promise<boolean>;

  /** Asks to choose from a list. Omitted like `confirm`. */
  select?: Select;

  /** Asks for a text answer. Omitted like `confirm`. */
  ask?: (question: string, defaultValue: string) => Promise<string>;
}

/** `issues` explains why init stopped, or holds the result of check once init has run. */
export type InitResult = Required<Pick<CommandResult, 'ok' | 'dryRun' | 'actions' | 'issues'>>;

/** What init reads from the project's config before the steps run. */
export interface InitConfigRead {
  /** The keys of the file that passed validation. */
  values: Partial<UserConfig>;

  /** What is wrong with the file, by key. */
  issues: ConfigIssues;
}

/** What the steps share: each reads what the steps before it found, and adds its own. */
export interface InitContext extends InitConfigRead {
  options: InitOptions;
  changes: ChangeSet;

  /** The project's config, with what the steps have detected so far, which is not written yet. */
  config: ResolvedConfig;

  /** The keys to set in the config file, written once at the end. */
  updates: Partial<UserConfig>;

  /** What the person should know about a choice init made. */
  notes: Issue[];
}
