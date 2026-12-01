import type { Issue } from '../../../issues.js';
import { RESERVED_BREAKPOINT_NAMES } from '../../defaults.js';
import { configError } from '../helpers/config-error.js';
import { isPlainObject } from '../helpers/is-plain-object.js';

function validateBreakpoint(name: string, query: unknown): Issue[] {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    return [configError(`"breakpoints.${name}" is not a valid name.`, 'Use lowercase letters, digits and dashes, e.g. "mobile" or "tablet".')];
  }

  if ((RESERVED_BREAKPOINT_NAMES as readonly string[]).includes(name)) {
    return [configError(`"breakpoints.${name}" can't be named "${name}": the name is taken by a style variant.`, 'Use another name, e.g. "mobile", "tablet" or "wide".')];
  }

  if (typeof query !== 'string' || !/^\(.+\)$/.test(query.trim())) {
    return [configError(`"breakpoints.${name}" must be a media query in parentheses, e.g. "(max-width: 767px)".`)];
  }

  return [];
}

/** The breakpoints: names (lowercase, not a reserved variant) and media queries in parentheses. */
export function validateBreakpoints(value: unknown): Issue[] {
  if (value === undefined) return [];

  if (!isPlainObject(value)) {
    return [configError('"breakpoints" must be an object of names and media queries, e.g. { "mobile": "(max-width: 767px)" }.')];
  }

  return Object.entries(value).flatMap(([name, query]) => validateBreakpoint(name, query));
}
