import { NAMING_STYLES } from '../../../naming.js';
import {
  APP_FILES_LOCATIONS,
  DEFAULT_APP_FOLDERS,
  DEFAULT_APP_ROUTER,
  DEFAULT_FEATURE_FOLDERS,
  DEFAULT_FEATURE_PUBLIC_API,
  DEFAULT_FEATURE_ROUTES,
  REQUIRED_FEATURE_FOLDERS,
  REQUIRED_FOLDERS,
  UNKNOWN_FOLDER_POLICIES,
} from '../../defaults.js';
import { defaultFolders } from '../../apply-defaults/merge-folders.js';
import { validateEnum } from '../helpers/validate-enum.js';
import type { ConfigIssues } from '../types.js';
import { validateComponentTypes } from './component-types.js';
import { validateFilePath } from './file-path.js';
import { validateFolderMap } from './folder-map.js';

/** Folders and files: their names, where they are, and what is allowed besides them. */
export function validateStructure(values: Record<string, unknown>): ConfigIssues {
  return {
    folders: validateFolderMap(values.folders, 'folders', defaultFolders(values.framework), REQUIRED_FOLDERS),
    featureFolders: validateFolderMap(values.featureFolders, 'featureFolders', DEFAULT_FEATURE_FOLDERS, REQUIRED_FEATURE_FOLDERS),
    appFolders: validateFolderMap(values.appFolders, 'appFolders', DEFAULT_APP_FOLDERS, []),
    featureNaming: validateEnum(values.featureNaming, 'featureNaming', NAMING_STYLES),
    unknownFolders: validateEnum(values.unknownFolders, 'unknownFolders', UNKNOWN_FOLDER_POLICIES),
    appFiles: validateEnum(values.appFiles, 'appFiles', APP_FILES_LOCATIONS),
    appRouter: validateFilePath(values.appRouter, 'appRouter', DEFAULT_APP_ROUTER),
    featurePublicApi: validateFilePath(values.featurePublicApi, 'featurePublicApi', DEFAULT_FEATURE_PUBLIC_API),
    featureRoutes: validateFilePath(values.featureRoutes, 'featureRoutes', DEFAULT_FEATURE_ROUTES),
    componentTypes: validateComponentTypes(values.componentTypes),
  };
}
