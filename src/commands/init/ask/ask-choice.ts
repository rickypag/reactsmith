import type { InitOptions } from '../types.js';

export interface Choice<T extends string> {
  choices: readonly T[];

  /** What the config says. */
  current: T | undefined;

  /** What the project suggests. */
  detected: T | undefined;

  /** The answer when neither says anything. Omitted when one must be given. */
  fallback?: T;

  /** The config has a value, and it can't be used: there is no default. */
  isCurrentWrong: boolean;

  question: (current: T | undefined, detected: T | undefined, isCurrentWrong: boolean) => string;
}

/**
 * Asks to choose, with the config's value as the default, else the detected one, else the fallback. Without anyone to
 * ask, the default is the answer: undefined when there is none.
 */
export async function askChoice<T extends string>(options: InitOptions, choice: Choice<T>): Promise<T | undefined> {
  const { choices, current, detected, fallback, isCurrentWrong, question } = choice;
  const preselected = isCurrentWrong ? undefined : (current ?? detected ?? fallback);

  if (!options.select || options.yes) return preselected;

  return options.select(question(current, detected, isCurrentWrong), choices, preselected);
}
