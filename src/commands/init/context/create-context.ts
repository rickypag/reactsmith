import { ChangeSet } from '../../../shared/changes.js';
import { applyDefaults } from '../../../shared/config/apply-defaults/apply-defaults.js';
import type { InitConfigRead, InitContext, InitOptions } from '../types.js';

/** The context the steps start from: the config that was read, with the defaults, and nothing planned yet. */
export function createContext(root: string, options: InitOptions, read: InitConfigRead): InitContext {
  return {
    ...read,
    options,
    changes: new ChangeSet(root),
    config: applyDefaults(read.values),
    updates: {},
    notes: [],
  };
}
