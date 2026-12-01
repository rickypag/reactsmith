import type { Issue } from '../../../issues.js';
import { configError } from '../helpers/config-error.js';
import { isPlainObject } from '../helpers/is-plain-object.js';

const TYPE_NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** The types of shared components, by group: each type is a folder, listed once. */
export function validateComponentTypes(value: unknown): Issue[] {
  if (value === undefined) return [];

  if (!isPlainObject(value)) {
    return [configError('"componentTypes" must be an object of groups, each a list of types, e.g. { "actions": ["buttons", "links"] }.')];
  }

  const issues: Issue[] = [];
  const seen = new Set<string>();

  for (const [group, types] of Object.entries(value)) {
    if (!Array.isArray(types) || types.some((type) => typeof type !== 'string' || !TYPE_NAME.test(type))) {
      issues.push(configError(`"componentTypes.${group}" must be a list of kebab-case folder names, e.g. ["buttons", "empty-states"].`));
      continue;
    }

    for (const type of types as string[]) {
      if (seen.has(type)) issues.push(configError(`The component type "${type}" is listed twice in "componentTypes".`, 'Each type belongs to one group.'));
      seen.add(type);
    }
  }

  return issues;
}
