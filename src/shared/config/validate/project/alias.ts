import type { Issue } from '../../../issues.js';
import { configError } from '../helpers/config-error.js';

export function validateAlias(value: unknown): Issue[] {
  if (value === undefined || value === null) return [];
  if (typeof value === 'string' && /^[^\s./\\][^\s/\\]*$/.test(value)) return [];

  return [configError('"alias" must be an import prefix such as "@" or "~", or null to disable it.')];
}
