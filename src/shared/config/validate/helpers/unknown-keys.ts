import type { Issue } from '../../../issues.js';
import type { ConfigIssues } from '../types.js';
import { configError } from './config-error.js';
import { formatList } from './format-list.js';

const KNOWN_KEYS = [
  '$schema',
  'framework',
  'srcDir',
  'folders',
  'featureFolders',
  'featureNaming',
  'unknownFolders',
  'appFiles',
  'alias',
  'router',
  'appFolders',
  'appRouter',
  'featurePublicApi',
  'featureRoutes',
  'imports',
  'viewSuffix',
  'inlineStyleLimit',
  'componentTypes',
  'layoutComponents',
  'textComponents',
  'interactiveComponents',
  'styles',
  'styling',
  'icons',
  'breakpoints',
  'i18n',
  'commands',
];

/** The keys of the config that don't exist, each under its own name. */
export function validateUnknownKeys(values: Record<string, unknown>): ConfigIssues {
  const unknown = Object.keys(values).filter((key) => !KNOWN_KEYS.includes(key));

  return Object.fromEntries(unknown.map((key) => [key, [configError(`Unknown key "${key}".`, `Allowed keys: ${formatList(KNOWN_KEYS)}.`)]]));
}

/** The unknown keys inside an object value, such as "router.foo". */
export function unknownSubKeys(object: Record<string, unknown>, allowed: readonly string[], label: string): Issue[] {
  return Object.keys(object)
    .filter((key) => !allowed.includes(key))
    .map((key) => configError(`Unknown key "${label}.${key}".`, `Allowed keys: ${formatList(allowed)}.`));
}
