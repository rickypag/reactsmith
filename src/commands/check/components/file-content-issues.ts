import path from 'node:path';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import { findSpecifiers, specifierPath } from '../../../shared/imports/specifiers.js';
import type { Issue } from '../../../shared/issues.js';
import type { TreeUnit } from '../../../shared/tree/types.js';
import { API_FOLDER } from '../units/api.js';
import { childrenIssues } from './children-issues.js';
import { componentFileConstants, componentFileProblems } from '../units/component-file.js';
import { CONTENT_SUFFIX, SKELETON_SUFFIX, type UnitFile } from '../units/unit-files.js';

const COMPONENT_FILE_HINT =
  'A component file holds only the component (an arrow function typed React.FC) and, if needed, its props interface. ' +
  'Move types to types.ts, helpers to utils.ts and constants to constants.ts (with "constant create").';

/** Content and Skeleton only get data through props: only the main component may use api/. */
function apiImportIssues(root: string, config: ResolvedConfig, unit: TreeUnit, file: UnitFile): Issue[] {
  if (!file.component.endsWith(CONTENT_SUFFIX) && !file.component.endsWith(SKELETON_SUFFIX)) return [];
  const absolute = path.join(root, file.fileRel);
  const apiDir = path.join(root, unit.folderRel, API_FOLDER);
  return findSpecifiers(file.text).flatMap((specifier): Issue[] => {
    const base = specifierPath(specifier.value, absolute, path.join(root, config.srcDir), config.alias)?.base;
    if (base === undefined || (base !== apiDir && !base.startsWith(apiDir + path.sep))) return [];
    return [{
      severity: 'error',
      code: 'component-content-imports-api',
      path: file.fileRel,
      message: `${file.component} imports "${specifier.value}", but only ${unit.name}.tsx may use ${API_FOLDER}/.`,
      hint: `Call the query or mutation in ${unit.name}.tsx and pass the data and callbacks to ${file.component} as props.`,
    }];
  });
}

/**
 * With a styling standard, constants in a component file are a warning, not an error: the file's styles may be one
 * (with the "const" placement), and a project that keeps other constants there is not broken by them.
 */
function constantIssues(config: ResolvedConfig, file: UnitFile): Issue[] {
  const allowStyles = config.styling?.placement === 'const';
  const constants = componentFileConstants(file.text, `${file.component}.tsx`, file.component).filter((constant) => !(allowStyles && constant.isStyle));

  if (constants.length === 0) return [];

  return [{
    severity: 'warning',
    code: 'component-file-constant',
    path: file.fileRel,
    message: `${constants.length === 1 ? 'Constant' : 'Constants'} ${constants.map((constant) => `"${constant.name}" (line ${constant.line})`).join(', ')} in the component file, which holds the component and its props interface.`,
    hint: `Move ${constants.length === 1 ? 'it' : 'them'} to constants.ts (with "constant create")${allowStyles ? '. A constant the element\'s styles are read from may stay.' : '.'}`,
  }];
}

/**
 * Each component file holds only its component and, if needed, its props interface, renders the children its props
 * declare, and, for Content and Skeleton, does not use api/.
 */
export function fileContentIssues(root: string, config: ResolvedConfig, unit: TreeUnit, files: UnitFile[]): Issue[] {
  return files.flatMap((file) => [
    ...childrenIssues(file.fileRel, file.text, file.component),
    ...(config.styling ? constantIssues(config, file) : []),
    ...componentFileProblems(file.text, `${file.component}.tsx`, file.component, { skipConstants: !!config.styling }).map((problem): Issue => ({
      severity: 'error',
      code: 'component-file-content',
      path: file.fileRel,
      message: problem,
      hint: COMPONENT_FILE_HINT,
    })),
    ...apiImportIssues(root, config, unit, file),
  ]);
}
