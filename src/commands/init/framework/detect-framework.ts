import type { Framework } from '../../../shared/config/types.js';
import { dependencyMajor } from '../../../shared/dependencies.js';

/**
 * The framework the project depends on: Next.js first, since a Next app may also have Vite as a dev tool
 * (e.g. through Vitest), then Vite. Undefined when neither is installed.
 */
export async function detectFramework(root: string): Promise<Framework | undefined> {
  if ((await dependencyMajor(root, 'next')) !== undefined) return 'next';
  if ((await dependencyMajor(root, 'vite')) !== undefined) return 'vite';

  return undefined;
}
