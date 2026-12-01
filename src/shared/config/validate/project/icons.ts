import type { Issue } from '../../../issues.js';
import { ICON_LIBRARIES } from '../../defaults.js';
import { configError } from '../helpers/config-error.js';
import { formatList } from '../helpers/format-list.js';
import { isPlainObject } from '../helpers/is-plain-object.js';
import { unknownSubKeys } from '../helpers/unknown-keys.js';

export function validateIcons(value: unknown): Issue[] {
  if (value === undefined) return [];
  if (!isPlainObject(value)) return [configError('"icons" must be an object such as { "library": "lucide-react" }.')];

  const issues = unknownSubKeys(value, ['library'], 'icons');

  if (typeof value.library !== 'string' || !(ICON_LIBRARIES as readonly string[]).includes(value.library)) {
    issues.push(configError(`"icons.library" must be one of ${formatList(ICON_LIBRARIES)}.`));
  }

  return issues;
}
