import type { Issue } from '../../../issues.js';
import { configError } from './config-error.js';
import { formatList } from './format-list.js';

/** A key that takes one of a few words. */
export function validateEnum(value: unknown, key: string, allowed: readonly string[]): Issue[] {
  if (value === undefined || (typeof value === 'string' && allowed.includes(value))) return [];

  return [configError(`"${key}" must be one of ${formatList(allowed)}.`)];
}
