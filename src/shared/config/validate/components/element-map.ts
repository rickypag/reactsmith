import type { Issue } from '../../../issues.js';
import { HTML_SOURCE } from '../../defaults.js';
import { configError } from '../helpers/config-error.js';
import { formatList } from '../helpers/format-list.js';
import { isPlainObject } from '../helpers/is-plain-object.js';

const HTML_TAG = /^[a-z][a-z0-9-]*$/;
const COMPONENT_NAME = /^[A-Z][A-Za-z0-9_]*$/;
const PACKAGE_NAME = /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*(\/[\w.-]+)*$/;

/** What an element map is for, in messages. */
const ELEMENT_MAPS = {
  layoutComponents: { example: '["div", "section"]' },
  textComponents: { example: '["span", "p"]' },
  interactiveComponents: { example: '["a", "button"]' },
} as const;

/** One import source of a map and the names it lists. */
function validateSource(key: string, source: string, names: unknown, alias: string | undefined): Issue[] {
  const label = `${key}.${source}`;
  const isHtml = source === HTML_SOURCE;
  const isAliasPath = alias !== undefined && source.startsWith(`${alias}/`);

  if (!isHtml && !isAliasPath && !PACKAGE_NAME.test(source)) {
    const hint = `Use "${HTML_SOURCE}" for HTML elements, a package such as "@mui/material", or a path${alias ? ` such as "${alias}/components/layout"` : ''}.`;

    return [configError(`"${label}" is not a valid import source.`, hint)];
  }

  if (!Array.isArray(names) || names.some((name) => typeof name !== 'string')) return [configError(`"${label}" must be an array of names.`)];

  const invalid = (names as string[]).filter((name) => !(isHtml ? HTML_TAG : COMPONENT_NAME).test(name));

  if (invalid.length === 0) return [];

  const hint = isHtml ? 'HTML elements are lowercase, e.g. "section".' : 'Components are PascalCase, e.g. "Stack".';

  return [configError(`"${label}" has invalid names: ${formatList(invalid)}.`, hint)];
}

/** A map of import sources to element names, such as "layoutComponents" or "textComponents". */
export function validateElementMap(value: unknown, key: keyof typeof ELEMENT_MAPS, alias: string | undefined): Issue[] {
  if (value === undefined) return [];

  if (!isPlainObject(value)) {
    return [configError(`"${key}" must be an object mapping import sources to component names, e.g. { "html": ${ELEMENT_MAPS[key].example} }.`)];
  }

  const issues = Object.entries(value).flatMap(([source, names]) => validateSource(key, source, names, alias));

  // The layout components replace the defaults, so an empty map leaves none. The other maps add to theirs.
  if (key === 'layoutComponents' && issues.length === 0 && Object.values(value).every((names) => (names as string[]).length === 0)) {
    return [configError(`"${key}" lists no layout components, so components could not be placed anywhere.`, `Add at least one, e.g. "${HTML_SOURCE}": ["div"].`)];
  }

  return issues;
}
