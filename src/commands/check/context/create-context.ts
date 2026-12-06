import type { CheckContext } from '../types.js';
import { readCheckConfig } from './read-check-config.js';

/** The context the rules start from: the config read once, and what is wrong with it, nothing checked yet. */
export async function createContext(root: string): Promise<CheckContext> {
  const { found, config, issues } = await readCheckConfig(root);

  return { root, configFound: found, config, issues };
}
