import type { Issue } from '../../../issues.js';
import { DEFAULT_IMPORT_RULES } from '../../defaults.js';
import { configError } from '../helpers/config-error.js';
import { isPlainObject } from '../helpers/is-plain-object.js';
import { unknownSubKeys } from '../helpers/unknown-keys.js';

export function validateImports(value: unknown): Issue[] {
  if (value === undefined) return [];
  if (!isPlainObject(value)) return [configError('"imports" must be an object of import rules.')];

  const allowed = Object.keys(DEFAULT_IMPORT_RULES);
  const wrong = allowed.filter((key) => value[key] !== undefined && typeof value[key] !== 'boolean');

  return [...unknownSubKeys(value, allowed, 'imports'), ...wrong.map((key) => configError(`"imports.${key}" must be true or false.`))];
}
