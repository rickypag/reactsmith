import type { Issue } from '../../../issues.js';
import { configError } from '../helpers/config-error.js';

export function validateViewSuffix(value: unknown): Issue[] {
  if (value === undefined || (typeof value === 'string' && /^[A-Za-z0-9]*$/.test(value))) return [];

  return [configError('"viewSuffix" must contain only letters and digits, e.g. "View" or "Page", or "" for none.')];
}
