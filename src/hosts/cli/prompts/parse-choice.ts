/**
 * The choice an answer means: its number in the list or its name, or the preselected one for an empty answer.
 * Undefined when the answer means none of them.
 */
export function parseChoice<T extends string>(answer: string, choices: readonly T[], preselected?: T): T | undefined {
  const typed = answer.trim().toLowerCase();

  if (typed === '') return preselected;

  return choices.find((choice, index) => typed === String(index + 1) || typed === choice.toLowerCase());
}
