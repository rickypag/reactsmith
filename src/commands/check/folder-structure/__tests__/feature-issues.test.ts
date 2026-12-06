import { describe, expect, it } from 'vitest';
import { runRule, summary } from '../../../../../test/rules.js';
import { checkFolderStructure } from '../folder-structure.js';

const run = (tree: Record<string, string>, config?: Record<string, unknown>) => runRule(checkFolderStructure, tree, config);

describe('feature issues', () => {
  const config = { appFiles: 'root' };

  it('accepts kebab-case features with known folders', async () => {
    const tree = {
      'src/features/auth/components/LoginForm.tsx': '',
      'src/features/auth/stores/': '',
      'src/features/user-profile/hooks/': '',
      'src/features/user-profile/index.ts': '',
    };

    expect(await run(tree, config)).toEqual([]);
  });

  it('enforces camelCase when configured', async () => {
    const camel = { ...config, featureNaming: 'camelCase' };

    expect(await run({ 'src/features/userProfile/': '' }, camel)).toEqual([]);

    const issues = await run({ 'src/features/user-profile/': '' }, camel);

    expect(summary(issues)).toEqual(['error feature-naming src/features/user-profile']);
    expect(issues[0]?.hint).toContain('"userProfile"');
  });

  it('accepts folders added to featureFolders', async () => {
    expect(await run({ 'src/features/auth/constants/': '' }, { ...config, featureFolders: { constants: 'constants' } })).toEqual([]);
  });

  it('allows the folder of a nested feature file', async () => {
    const tree = { 'src/features/auth/routes/index.tsx': '' };

    expect(summary(await run(tree, config))).toEqual(['error unknown-feature-folder src/features/auth/routes']);
    expect(await run(tree, { ...config, featureRoutes: 'routes/index.tsx' })).toEqual([]);
  });

  it('leaves loose files in the features folder to other checks', async () => {
    expect(await run({ 'src/features/index.ts': '' }, config)).toEqual([]);
  });

  it('checks the renamed features folder', async () => {
    expect(summary(await run({ 'src/apps/Auth/': '' }, { ...config, folders: { features: 'apps' } }))).toEqual(['error feature-naming src/apps/Auth']);
  });
});
