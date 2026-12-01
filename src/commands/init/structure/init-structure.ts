import { planAliasSetup } from '../../../shared/alias/setup.js';
import { DEFAULT_COMPONENT_TYPES } from '../../../shared/config/defaults.js';
import { configHasKey } from '../../../shared/config/write.js';
import { isNext } from '../../../shared/framework/is-next.js';
import { planAppFilesMove } from '../../../shared/structure/app-files.js';
import type { InitContext } from '../types.js';
import { decideAppFiles } from './app-files.js';
import { readRootAppFiles } from './root-app-files.js';

/** Folders: where the App files live, the types of shared components, and the import alias. */
export async function initStructure({ options, changes, config, updates }: InitContext): Promise<void> {
  const rootAppFiles = await readRootAppFiles(changes.root, config);

  // A Next app has no App component: its root layout takes that place, in Next's own app folder.
  if (!isNext(config)) {
    updates.appFiles = await decideAppFiles(config, rootAppFiles, options);
  }

  // The types of shared components are written out, so the team sees them and can change them.
  if (!(await configHasKey(changes, 'componentTypes'))) {
    updates.componentTypes = Object.fromEntries(Object.entries(DEFAULT_COMPONENT_TYPES).map(([group, types]) => [group, [...types]]));
  }

  if (updates.appFiles === 'app') await planAppFilesMove(changes, config);

  await planAliasSetup(changes, config);
}
