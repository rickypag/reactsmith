import { describe, expect, it } from 'vitest';
import { runRule, summary } from '../../../../../test/rules.js';
import { checkFolderStructure } from '../folder-structure.js';

const run = (tree: Record<string, string>, config?: Record<string, unknown>) => runRule(checkFolderStructure, tree, config);

describe('app issues', () => {
  const config = { appFiles: 'app' };

  it('accepts folders added to appFolders', async () => {
    expect(await run({ 'src/app/widgets/': '' }, { ...config, appFolders: { widgets: 'widgets' } })).toEqual([]);
  });

  it('follows the unknownFolders policy', async () => {
    expect(summary(await run({ 'src/app/widgets/': '' }, { ...config, unknownFolders: 'warn' }))).toEqual(['warning unknown-app-folder src/app/widgets']);
  });

  it('allows the folder of a nested router file', async () => {
    expect(await run({ 'src/app/routing/router.tsx': '' }, { ...config, appRouter: 'routing/router.tsx' })).toEqual([]);
  });
});
