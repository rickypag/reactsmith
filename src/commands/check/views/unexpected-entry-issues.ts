import type { Dirent } from 'node:fs';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import type { Issue } from '../../../shared/issues.js';
import { VIEW_COMPONENTS_FOLDER } from '../../../shared/tree/list-units.js';
import type { TreeUnit } from '../../../shared/tree/types.js';
import { API_FOLDER } from '../units/api.js';
import { styleFilesOf, unitEntryIssues } from '../units/unit-entries.js';

/** The view's data loader, which the routes run before rendering it ("view create --loader"). */
const LOADER_FILE = 'loader.ts';

const ELSEWHERE = "Move other code to the feature's hooks/, utils/ or types/ folders. The view's own components go in its components/ folder.";

/**
 * The view folder holds only the view file, its style file, its loader, index.ts, and the folders api/, components/,
 * tests/ and stories/. components/ holds the components only this view uses.
 */
export function unexpectedEntryIssues(config: ResolvedConfig, unit: TreeUnit, entries: Dirent[]): Issue[] {
  const viewFile = `${unit.name}.tsx`;
  return unitEntryIssues(config, unit, entries, {
    code: 'view-unexpected-file',
    files: [viewFile, ...styleFilesOf(config, viewFile), LOADER_FILE, 'index.ts'],
    folders: [API_FOLDER, VIEW_COMPONENTS_FOLDER],
    fileHint: `A view folder holds ${viewFile}, its style file, ${LOADER_FILE} and index.ts. ${ELSEWHERE}`,
    folderHint: ELSEWHERE,
  });
}
