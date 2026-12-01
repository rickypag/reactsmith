import { planAliasSetup } from '../../../shared/alias/setup.js';
import { IssueError } from '../../../shared/issues.js';
import { askChoice } from '../ask/ask-choice.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { recordAlias } from './record-alias.js';
import { commandsQuestion, commandsRequired, type CommandsChoice } from './commands-messages.js';

const CHOICES: readonly CommandsChoice[] = ['check-only', 'commands'];

/** What the config says: nothing, or one of the two. */
function currentChoice(commands: boolean | undefined): CommandsChoice | undefined {
  if (commands === undefined) return undefined;

  return commands ? 'commands' : 'check-only';
}

/** Check only, or check and commands. Without the commands, init changes none of your code. */
export async function initCommands(context: InitContext): Promise<void> {
  const { options, values, issues } = context;
  const isCurrentWrong = issues.commands !== undefined;

  // --commands answers in advance, for scripts.
  const choice = options.commands
    ? 'commands'
    : await askChoice(options, {
        choices: CHOICES,
        current: currentChoice(values.commands),
        detected: undefined,
        fallback: 'check-only',
        isCurrentWrong,
        question: commandsQuestion,
      });

  if (!choice) throw new IssueError(commandsRequired());

  // Off is the default: it is written only over a value the file has.
  if (choice === 'commands' || values.commands !== undefined || isCurrentWrong) context.updates.commands = choice === 'commands';

  rebuildConfig(context);

  await recordAlias(context);

  // What the commands write their imports with.
  if (context.config.commands) await planAliasSetup(context.changes, context.config);
}
