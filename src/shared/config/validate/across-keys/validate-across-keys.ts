import type { UserConfig } from '../../types.js';
import type { ConfigIssues } from '../types.js';
import { validateAppFilesFolder } from './app-files-folder.js';
import { validateFeatureFiles, validatePublicApiRule } from './feature-files.js';
import { validateNextFolders } from './next-folders.js';
import { validateNextRouter } from './next-router.js';

/**
 * What only two keys together can get wrong. Takes the keys that passed on their own, and the values as written.
 * Each issue goes to the key to change.
 */
export function validateAcrossKeys(written: Record<string, unknown>, passed: Partial<UserConfig>): ConfigIssues {
  const nextFolders = validateNextFolders(passed);

  return {
    router: validateNextRouter(passed),
    ...nextFolders,
    appFiles: validateAppFilesFolder(passed),
    featureRoutes: validateFeatureFiles(written, passed),
    featurePublicApi: validatePublicApiRule(written, passed),
  };
}
