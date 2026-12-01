import { isNext } from '../../../shared/framework/is-next.js';
import type { InitContext } from '../types.js';
import { decideAppLocation } from './app-location.js';
import { decideUnknownFolders, recordComponentTypes } from './other-folders.js';
import { decideSrcDir } from './src-dir.js';

/** Folders: where the code is, where the app lives, and how strict the structure is. */
export async function initFolders(context: InitContext): Promise<void> {
  // First: the other decisions look inside it.
  await decideSrcDir(context);

  // Next.js owns its app folder, so there is nothing to ask about it.
  if (!isNext(context.config)) await decideAppLocation(context);

  await decideUnknownFolders(context);

  recordComponentTypes(context);
}
