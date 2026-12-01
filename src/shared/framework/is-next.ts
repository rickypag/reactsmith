import type { ResolvedConfig } from '../config/types.js';

/** Whether the project is a Next.js app: Next routes the pages, so ReactSmith creates and checks no router. */
export function isNext(config: Pick<ResolvedConfig, 'framework'>): boolean {
  return config.framework === 'next';
}
