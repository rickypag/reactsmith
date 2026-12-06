import type { Dirent } from 'node:fs';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import type { Issue } from '../../../shared/issues.js';
import { unknownFolders } from './unknown-folders.js';

/**
 * The folders directly inside the source folder must be ones the project's structure has: by default app (shell in
 * Next.js), assets, components, config, features, hooks, lib, stores, testing, types and utils, or the ones the
 * "folders" setting names. Any other folder is reported as unknown, with the severity of "unknownFolders" (error by
 * default). Only the first level is looked at, and only folders: files there belong to file-placement.
 */
export function srcIssues(config: ResolvedConfig, entries: Dirent[]): Issue[] {
  const { tree } = config;

  return unknownFolders(config, 'folders', tree.src, tree.srcDir, entries);
}
