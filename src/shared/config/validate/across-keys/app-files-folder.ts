import type { Issue } from '../../../issues.js';
import { defaultFolders, mergeFolders } from '../../apply-defaults/merge-folders.js';
import type { UserConfig } from '../../types.js';
import { configError } from '../helpers/config-error.js';

export function validateAppFilesFolder({ framework, appFiles, folders }: Partial<UserConfig>): Issue[] {
  if (appFiles !== 'app' || mergeFolders(folders, defaultFolders(framework)).app) return [];

  return [configError('"appFiles" is "app" but "folders.app" is disabled.', 'Enable "folders.app" or set "appFiles" to "root".')];
}
