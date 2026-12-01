import type { Issue } from '../../../issues.js';
import { CONFIG_FILE } from '../../defaults.js';

export function configError(message: string, hint?: string): Issue {
  return { severity: 'error', code: 'config-invalid', path: CONFIG_FILE, message, hint };
}
