import { describe, expect, it } from 'vitest';
import { runRule, summary } from '../../../../../test/rules.js';
import { checkFolderStructure } from '../folder-structure.js';

const run = (tree: Record<string, string>, config?: Record<string, unknown>) => runRule(checkFolderStructure, tree, config);

describe('shared components issues', () => {
  const config = { appFiles: 'app' };

  it('follows the unknownFolders policy', async () => {
    expect(summary(await run({ 'src/components/widgets/': '' }, { ...config, unknownFolders: 'warn' }))).toEqual(['warning unknown-component-type src/components/widgets']);
    expect(await run({ 'src/components/widgets/': '' }, { ...config, unknownFolders: 'allow' })).toEqual([]);
  });

  it('accepts types added to componentTypes, and suggests the type a name only differs from by case', async () => {
    expect(await run({ 'src/components/charts/': '' }, { ...config, componentTypes: { data: ['charts'] } })).toEqual([]);

    const issues = await run({ 'src/components/Buttons/': '' }, config);

    expect(summary(issues)).toEqual(['error unknown-component-type src/components/Buttons']);
    expect(issues[0]?.hint).toBe('Folder names are case-sensitive: rename it to "buttons".');
  });
});
