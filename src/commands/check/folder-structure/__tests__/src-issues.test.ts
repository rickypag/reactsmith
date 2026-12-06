import { describe, expect, it } from 'vitest';
import { runRule, summary } from '../../../../../test/rules.js';
import { checkFolderStructure } from '../folder-structure.js';

const run = (tree: Record<string, string>, config?: Record<string, unknown>) => runRule(checkFolderStructure, tree, config);

describe('src issues', () => {
  const config = { appFiles: 'root' };

  it('accepts every default folder and loose files', async () => {
    const tree = Object.fromEntries(
      ['app', 'assets', 'components', 'config', 'features', 'hooks', 'lib', 'stores', 'testing', 'types', 'utils'].map((name) => [`src/${name}/`, '']),
    );

    expect(await run({ ...tree, 'src/main.tsx': '', 'src/vite-env.d.ts': '' }, config)).toEqual([]);
  });

  it('follows unknownFolders: "warn" and "allow"', async () => {
    expect(summary(await run({ 'src/services/': '' }, { ...config, unknownFolders: 'warn' }))).toEqual(['warning unknown-folder src/services']);
    expect(await run({ 'src/services/': '' }, { ...config, unknownFolders: 'allow' })).toEqual([]);
  });

  it('accepts added and renamed folders, and rejects the old name', async () => {
    const custom = { ...config, folders: { features: 'apps', services: 'services' } };

    expect(await run({ 'src/apps/': '', 'src/services/': '' }, custom)).toEqual([]);
    expect(summary(await run({ 'src/features/': '' }, custom))).toEqual(['error unknown-folder src/features']);
  });

  it('rejects disabled folders', async () => {
    expect(summary(await run({ 'src/stores/': '' }, { ...config, folders: { stores: null } }))).toEqual(['error unknown-folder src/stores']);
  });
});
