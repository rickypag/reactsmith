import { normalizeSrcDir } from '../../apply-defaults/normalize.js';
import { defaultFolders, mergeFolders } from '../../apply-defaults/merge-folders.js';
import { NEXT_APP_FOLDER, NEXT_SHELL_FOLDER } from '../../defaults.js';
import type { UserConfig } from '../../types.js';
import { configError } from '../helpers/config-error.js';
import type { ConfigIssues } from '../types.js';

/** In a Next.js app, "app" is Next's folder: none of ReactSmith's can take it. */
export function validateNextFolders({ framework, srcDir, folders }: Partial<UserConfig>): ConfigIssues {
  if (framework !== 'next') return {};

  const taken = Object.entries(mergeFolders(folders, defaultFolders(framework))).filter(([, name]) => name === NEXT_APP_FOLDER);

  return {
    folders: taken.map(([role]) =>
      configError(
        `"folders.${role}" cannot be "${NEXT_APP_FOLDER}" in a Next.js app: ${normalizeSrcDir(srcDir)}/${NEXT_APP_FOLDER}/ is Next's, for its pages.`,
        role === 'app' ? `Use another name, e.g. "${NEXT_SHELL_FOLDER}" (the default).` : 'Use another name.',
      ),
    ),
  };
}
