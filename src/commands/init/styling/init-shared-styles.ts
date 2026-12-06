import type { InitContext } from '../types.js';
import { findDeclaredVariables, sharedStylesFolder, starterImport } from './detect-shared-styles.js';
import { starterQuestion } from './styling-messages.js';
import { STARTER_FILE, STARTER_VALUES } from './starter-values.js';

/** Plans using the starter: imported by the stylesheet init creates, or left as a todo for the app's own. */
async function planStarterImport({ changes, config }: InitContext, starterRel: string, isGlobalNew: boolean): Promise<void> {
  const globalRel = config.styling!.global!;
  const line = starterImport(globalRel, starterRel);

  if (isGlobalNew) {
    changes.writeSilently(changes.resolve(globalRel), `${(await changes.read(globalRel)) ?? ''}\n${line}\n`);

    return;
  }

  changes.todo(globalRel, `import the design values at the top of the file: ${line}`);
}

/**
 * The values the design shares (colors, text styles, spacing, radius) live in the app's styles folder, as plain CSS
 * variables. A project that declares variables already keeps them; otherwise the starter set is offered once, and from
 * then on the project owns it.
 */
export async function initSharedStyles(context: InitContext, isGlobalNew: boolean): Promise<void> {
  const { options, changes, config } = context;
  const folder = sharedStylesFolder(config);

  // Only an app whose styling is checked, and without the commands, which write the design values themselves.
  if (!config.styling?.global || config.commands) return;

  if (!folder) {
    changes.skip(config.styling.global, 'no styles folder in the app (the app or its styles folder is turned off), so no design values are added');

    return;
  }

  const declared = await findDeclaredVariables(context, folder);

  if (declared) {
    changes.skip(declared, 'the design values are already CSS variables');

    return;
  }

  const starterRel = `${folder}/${STARTER_FILE}`;

  if ((await changes.read(starterRel)) !== undefined) {
    changes.skip(starterRel, 'already exists');

    return;
  }

  if (options.confirm && !options.yes && !(await options.confirm(starterQuestion(starterRel)))) return;

  changes.write(starterRel, STARTER_VALUES, { type: 'create', message: 'design values: colors, text styles, spacing and radius, as CSS variables' });

  await planStarterImport(context, starterRel, isGlobalNew);
}
