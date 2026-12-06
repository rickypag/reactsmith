import path from 'node:path';
import { isStylesheetPath } from '../../../shared/config/validate/styling/styling-choice.js';
import { askChoice } from '../ask/ask-choice.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { detectGlobalStylesheets, entryFiles } from './detect-global-stylesheet.js';
import { globalStylesheetQuestion, newGlobalStylesheetQuestion } from './styling-messages.js';

/** The path of a new stylesheet, asked again until it is one; without anyone to ask, the default. */
async function askNewPath({ options }: InitContext, preselected: string): Promise<string> {
  if (!options.ask || options.yes) return preselected;

  let rejected: string | undefined;

  for (;;) {
    const answer = await options.ask(newGlobalStylesheetQuestion(rejected), preselected);

    if (isStylesheetPath(answer)) return answer;

    rejected = answer;
  }
}

/** Plans an empty stylesheet, and a todo to import it: init leaves the code of the app to its developers. */
async function planEmptyStylesheet(context: InitContext, fileRel: string): Promise<void> {
  const { changes, config } = context;

  changes.write(fileRel, '/* Global styles: resets, and the values the design shares (colors, text, spacing). */\n', { type: 'create', message: 'global styles' });

  for (const entryRel of entryFiles(config)) {
    if ((await changes.read(entryRel)) === undefined) continue;

    const relative = path.posix.relative(path.posix.dirname(entryRel), fileRel);

    changes.todo(entryRel, `import the global styles: import '${relative.startsWith('.') ? relative : `./${relative}`}';`);

    return;
  }
}

/**
 * The global stylesheet every app needs, even an empty one: the one the app imports, or a new one. Returns whether
 * it plans to create it.
 */
export async function initGlobalStylesheet(context: InitContext): Promise<boolean> {
  const { options, values, config } = context;

  // Only an app whose styling is checked.
  if (!config.styling) return false;

  const current = values.styling?.global;
  const { found, fallback } = await detectGlobalStylesheets(context);
  const choices = [...new Set([...(current ? [current] : []), ...found])];

  const global = choices.length
    ? (await askChoice(options, { choices, current, detected: found[0], isCurrentWrong: false, question: globalStylesheetQuestion }))!
    : await askNewPath(context, fallback);

  context.updates.styling = { ...config.styling, global };

  // With the commands, the global styles come with the design values they write.
  const isNew = (await context.changes.read(global)) === undefined && !config.commands;

  if (isNew) await planEmptyStylesheet(context, global);

  rebuildConfig(context);

  return isNew;
}
