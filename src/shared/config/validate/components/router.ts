import type { Issue } from '../../../issues.js';
import { REACT_ROUTER_VERSIONS, ROUTER_LIBRARIES, ROUTER_MODES } from '../../defaults.js';
import { configError } from '../helpers/config-error.js';
import { formatList } from '../helpers/format-list.js';
import { isPlainObject } from '../helpers/is-plain-object.js';
import { unknownSubKeys } from '../helpers/unknown-keys.js';

export function validateRouter(value: unknown): Issue[] {
  // null: chosen to have no router.
  if (value === undefined || value === null) return [];
  if (!isPlainObject(value)) return [configError('"router" must be an object with "library", "version" and "mode".')];

  const issues = unknownSubKeys(value, ['library', 'version', 'mode'], 'router');
  const { library, version, mode } = value;

  if (typeof library !== 'string' || !(ROUTER_LIBRARIES as readonly string[]).includes(library)) {
    issues.push(configError(`"router.library" must be one of ${formatList(ROUTER_LIBRARIES)}.`));
  }

  if (typeof version !== 'number' || !(REACT_ROUTER_VERSIONS as readonly number[]).includes(version)) {
    issues.push(configError(`"router.version" must be a supported major version: ${REACT_ROUTER_VERSIONS.join(', ')}.`));
  }

  if (typeof mode !== 'string' || !(ROUTER_MODES as readonly string[]).includes(mode)) {
    const hint = mode === 'declarative' ? 'Declarative mode is not supported yet.' : undefined;

    issues.push(configError(`"router.mode" must be one of ${formatList(ROUTER_MODES)}.`, hint));
  }

  return issues;
}
