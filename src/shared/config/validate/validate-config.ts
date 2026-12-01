import type { UserConfig } from '../types.js';
import { validateAcrossKeys } from './across-keys/validate-across-keys.js';
import { validateComponents } from './components/validate-components.js';
import { hasKeyErrors } from './helpers/has-key-errors.js';
import { validateUnknownKeys } from './helpers/unknown-keys.js';
import { validateProject } from './project/validate-project.js';
import { validateStructure } from './structure/validate-structure.js';
import { validateStyling } from './styling/validate-styling.js';
import type { ConfigIssues, ConfigValidation } from './types.js';

/** The keys that passed, as the file has them. */
function passingValues(values: Record<string, unknown>, issues: ConfigIssues): Partial<UserConfig> {
  return Object.fromEntries(Object.entries(values).filter(([key]) => !hasKeyErrors(issues, key))) as Partial<UserConfig>;
}

/** Adds the issues to their keys, leaving out the keys without any. */
function addIssues(target: ConfigIssues, found: ConfigIssues): void {
  for (const [key, issues] of Object.entries(found)) {
    if (issues.length) target[key] = [...(target[key] ?? []), ...issues];
  }
}

/**
 * Judges the values it is given, and nothing else: no disk, no defaults filled in. Never throws. Each key is judged on
 * its own first, then the keys that passed against each other.
 */
export function validateConfig(values: Record<string, unknown>): ConfigValidation {
  const issues: ConfigIssues = {};

  addIssues(issues, validateUnknownKeys(values));

  addIssues(issues, validateProject(values));

  addIssues(issues, validateStructure(values));

  addIssues(issues, validateStyling(values));

  addIssues(issues, validateComponents(values));

  addIssues(issues, validateAcrossKeys(values, passingValues(values, issues)));

  return { values: passingValues(values, issues), issues };
}
