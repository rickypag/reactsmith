import type { Issue } from '../../issues.js';
import type { UserConfig } from '../types.js';

/** The issues of the config, by the key they are about. A key without issues isn't listed. */
export type ConfigIssues = Record<string, Issue[]>;

export interface ConfigValidation {
  /** The keys of the file that passed, as written: no defaults. */
  values: Partial<UserConfig>;

  issues: ConfigIssues;
}
