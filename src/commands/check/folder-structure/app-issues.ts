import path from 'node:path';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import { readDir } from '../../../shared/files.js';
import type { Issue } from '../../../shared/issues.js';
import { unknownFolders } from './unknown-folders.js';

/**
 * The folders directly inside the app folder (src/app, or src/shell in Next.js) must be ones the structure has: by
 * default components, layouts, styles and views, or the ones the "appFolders" setting names. Any other folder is
 * reported as unknown, with the severity of "unknownFolders". Only the first level is looked at: what is inside each
 * folder belongs to the rule of that kind of folder. Nothing is checked when the project turned the app folder off
 * ("folders.app": null, the "elsewhere" answer of init).
 */
export async function appIssues(root: string, config: ResolvedConfig): Promise<Issue[]> {
  const { app } = config.tree;
  if (!app) return [];

  return unknownFolders(config, 'appFolders', app, app.path, (await readDir(path.join(root, app.path))) ?? []);
}
