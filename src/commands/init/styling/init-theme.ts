import { askChoice } from '../ask/ask-choice.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { detectThemeExports } from './detect-theme.js';
import { themeQuestion } from './styling-messages.js';

/** The answer that says the app has no theme to check names against. */
export const NO_THEME = 'none';

/**
 * The theme of the app, when it has one in code: the object whose names styles may use ('primary.main'). Check reads
 * its type to warn about a name it doesn't have. Without a theme, there is nothing to ask and nothing is checked.
 */
export async function initTheme(context: InitContext): Promise<void> {
  const { options, values, config } = context;

  // Only an app whose styling is checked.
  if (!config.styling) return;

  const detected = await detectThemeExports(context);
  const current = values.styling?.theme === null ? NO_THEME : values.styling?.theme;

  if (detected.length === 0 && !current) return;

  const choices = [...new Set([...(current && current !== NO_THEME ? [current] : []), ...detected, NO_THEME])];

  const choice = (await askChoice(options, {
    choices,
    current,
    detected: detected[0],
    fallback: NO_THEME,
    isCurrentWrong: false,
    question: (answered, found) => themeQuestion(answered, found, detected),
  }))!;

  // Not having a theme is written only over a value the file has, or a theme that was found.
  if (choice === NO_THEME && current === undefined && detected.length === 0) return;

  context.updates.styling = { ...config.styling, theme: choice === NO_THEME ? null : choice };

  rebuildConfig(context);
}
