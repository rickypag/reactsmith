import type { Issue } from '../../../issues.js';
import { configError } from '../helpers/config-error.js';

export function validateCommands(value: unknown): Issue[] {
  if (value === undefined || typeof value === 'boolean') return [];

  return [configError('"commands" must be true or false.')];
}
