import type { Issue } from '../../../issues.js';
import { configError } from '../helpers/config-error.js';

export function validateInlineStyleLimit(value: unknown): Issue[] {
  if (value === undefined || (typeof value === 'number' && Number.isInteger(value) && value >= 0)) return [];

  return [configError('"inlineStyleLimit" must be a whole number, e.g. 3, or 0 to allow no inline styling.')];
}
