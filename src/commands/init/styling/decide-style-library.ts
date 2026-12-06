import { STYLE_LIBRARIES } from '../../../shared/config/defaults.js';
import { dependencyMajor } from '../../../shared/dependencies.js';
import { IssueError } from '../../../shared/issues.js';
import { askChoice } from '../ask/ask-choice.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { stylesConflict, stylesQuestion, tailwindInstalledNote } from './styling-messages.js';

/**
 * How the commands write styles. Tailwind being installed doesn't decide it: create-next-app installs Tailwind by
 * default, whether or not anyone chose it. So, unless the config or --styles says, a project with Tailwind is asked,
 * CSS Modules being the recommended answer; when nobody can be asked, it gets CSS Modules and a note saying how to
 * choose Tailwind. The choice is saved, so the question comes once, and changing it later is a conversion.
 */
export async function decideStyleLibrary(context: InitContext): Promise<void> {
  const { options, values, notes } = context;
  const current = values.styles;

  if (current !== undefined) {
    if (options.styles !== undefined && options.styles !== current) throw new IssueError(stylesConflict(current, options.styles));

    return;
  }

  if (options.styles !== undefined) {
    context.updates.styles = options.styles;
  } else if (context.config.commands && (await dependencyMajor(context.changes.root, 'tailwindcss')) !== undefined) {
    const isAsked = !!options.select && !options.yes;

    context.updates.styles = (await askChoice(options, {
      choices: STYLE_LIBRARIES,
      current: undefined,
      detected: undefined,
      fallback: 'css-modules',
      isCurrentWrong: false,
      question: stylesQuestion,
    }))!;

    if (!isAsked) notes.push(tailwindInstalledNote());
  }

  rebuildConfig(context);
}
