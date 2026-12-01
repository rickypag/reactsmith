import type { Issue } from '../../../issues.js';
import { CONFIG_FILE } from '../../defaults.js';
import type { UserConfig } from '../../types.js';

/** Next.js routes the pages itself: a router in its config is unused. It is kept, and reported. */
export function validateNextRouter({ framework, router }: Partial<UserConfig>): Issue[] {
  if (framework !== 'next' || !router) return [];

  return [
    {
      severity: 'warning',
      code: 'config-unused-key',
      path: CONFIG_FILE,
      message: '"router" is ignored when "framework" is "next": Next.js routes the pages itself.',
      hint: 'Remove "router" from the config if you don\'t need it.',
    },
  ];
}
