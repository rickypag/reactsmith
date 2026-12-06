import type { UserConfig } from '../../../shared/config/types.js';

export const STYLING_CHOICES = ['check', 'skip'] as const;

export type StylingChoice = (typeof STYLING_CHOICES)[number];

/** What the config says about checking styling: null is "skip", and no key says nothing. */
export function currentStylingChoice({ styling }: Partial<UserConfig>): StylingChoice | undefined {
  if (styling === undefined) return undefined;

  return styling === null ? 'skip' : 'check';
}
