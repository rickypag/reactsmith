import type { Issue } from '../../../issues.js';
import { normalizeFilePath } from '../../apply-defaults/normalize.js';
import { configError } from '../helpers/config-error.js';

const CODE_FILE = /\.(ts|tsx|js|jsx)$/;
const INVALID_SEGMENT_CHARS = /[<>:"|?*]/;

/** A file path inside each feature ("index.ts", "routes/index.tsx") or inside the app folder ("router.tsx"). */
export function validateFilePath(value: unknown, key: 'featurePublicApi' | 'featureRoutes' | 'appRouter', example: string): Issue[] {
  const where = key === 'appRouter' ? 'the app folder' : 'the feature';

  if (value === undefined || value === null) return [];
  if (typeof value !== 'string') return [configError(`"${key}" must be a file path inside ${where}, or null to disable it.`)];

  const normalized = normalizeFilePath(value);
  const validSegments = normalized.split('/').every((segment) => segment !== '' && segment !== '.' && segment !== '..' && !INVALID_SEGMENT_CHARS.test(segment));

  if (!validSegments || !CODE_FILE.test(normalized)) {
    return [configError(`"${key}" must be a .ts, .tsx, .js or .jsx file inside ${where}, got "${value}".`, `e.g. "${example}".`)];
  }

  return [];
}
