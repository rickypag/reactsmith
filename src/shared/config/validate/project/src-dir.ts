import type { Issue } from '../../../issues.js';
import { normalizeSrcDir } from '../../apply-defaults/normalize.js';
import { configError } from '../helpers/config-error.js';

export function validateSrcDir(value: unknown): Issue[] {
  if (value === undefined) return [];
  if (typeof value !== 'string' || value.trim() === '') return [configError('"srcDir" must be a non-empty string.')];

  const normalized = normalizeSrcDir(value);
  const segments = normalized.split('/');

  if (/^([a-zA-Z]:|\/)/.test(normalized) || segments.includes('..') || normalized === '' || normalized === '.') {
    return [configError(`"srcDir" must be a folder inside the project, got "${value}".`, 'Use a relative path such as "src".')];
  }

  return [];
}
