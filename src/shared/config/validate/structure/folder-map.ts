import type { Issue } from '../../../issues.js';
import { CONFIG_FILE } from '../../defaults.js';
import { configError } from '../helpers/config-error.js';
import { isPlainObject } from '../helpers/is-plain-object.js';

const INVALID_FOLDER_CHARS = /[\\/<>:"|?*]/;

type FolderMapKey = 'folders' | 'featureFolders' | 'appFolders';

function nothingToDisable(key: FolderMapKey, role: string): Issue {
  return {
    severity: 'warning',
    code: 'config-unused-key',
    path: CONFIG_FILE,
    message: `"${key}.${role}" is null but "${role}" is not a default folder, so there is nothing to disable.`,
    hint: `Remove "${role}" from "${key}".`,
  };
}

/** Two roles can't share a folder name. */
function duplicateNames(key: FolderMapKey, folders: Record<string, string | null>): Issue[] {
  const issues: Issue[] = [];
  const roleByName = new Map<string, string>();

  for (const [role, name] of Object.entries(folders)) {
    if (name === null) continue;

    // Compare case-insensitively: on Windows and macOS "Hooks" and "hooks" are the same folder.
    const existing = roleByName.get(name.toLowerCase());

    if (existing) issues.push(configError(`"${key}.${existing}" and "${key}.${role}" both use the folder name "${name}".`));
    else roleByName.set(name.toLowerCase(), role);
  }

  return issues;
}

/** A map of roles to folder names: valid names, the required roles kept, and no name used twice, defaults included. */
export function validateFolderMap(value: unknown, key: FolderMapKey, defaults: Readonly<Record<string, string>>, required: readonly string[]): Issue[] {
  const issues: Issue[] = [];
  const merged: Record<string, string | null> = { ...defaults };

  if (value !== undefined && !isPlainObject(value)) {
    issues.push(configError(`"${key}" must be an object mapping roles to folder names.`));
  }

  for (const [role, name] of Object.entries(isPlainObject(value) ? value : {})) {
    const label = `${key}.${role}`;

    if (name === null) {
      if (required.includes(role)) {
        issues.push(configError(`"${label}" is required and cannot be disabled.`, `Rename it instead, e.g. "${role}": "my-${role}".`));
        continue;
      }

      if (!(role in defaults)) issues.push(nothingToDisable(key, role));
      merged[role] = null;
      continue;
    }

    if (typeof name !== 'string' || name.trim() === '') {
      issues.push(configError(`"${label}" must be a folder name or null.`));
      continue;
    }

    if (name !== name.trim() || INVALID_FOLDER_CHARS.test(name) || name === '.' || name === '..') {
      issues.push(configError(`"${label}" has an invalid folder name "${name}".`, 'Use a single folder name without slashes or special characters.'));
      continue;
    }

    merged[role] = name;
  }

  return [...issues, ...duplicateNames(key, merged)];
}
