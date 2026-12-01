import { DEFAULT_FOLDERS, NEXT_SHELL_FOLDER } from '../defaults.js';
import type { FolderMapInput } from '../types.js';

/** The default folders of the project. In a Next.js app, "app" is Next's folder: ReactSmith's app folder is the shell. */
export function defaultFolders(framework: unknown): Readonly<Record<string, string>> {
  return framework === 'next' ? { ...DEFAULT_FOLDERS, app: NEXT_SHELL_FOLDER } : DEFAULT_FOLDERS;
}

/** The config's folders over the defaults, entry by entry. A folder set to null is left out. */
export function mergeFolders(folders: FolderMapInput | undefined, defaults: Readonly<Record<string, string>>): Record<string, string> {
  const merged = Object.entries({ ...defaults, ...folders });

  return Object.fromEntries(merged.filter((entry): entry is [string, string] => entry[1] !== null));
}
