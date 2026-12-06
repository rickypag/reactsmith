import { describe, expect, it } from 'vitest';
import { runRule, summary, testExamples } from '../../../../../test/rules.js';
import { codes, examples } from '../examples.js';
import { checkFolderStructure } from '../folder-structure.js';

const run = (tree: Record<string, string>, config?: Record<string, unknown>) => runRule(checkFolderStructure, tree, config);

describe('folder structure: examples', () => {
  testExamples(checkFolderStructure, examples, codes);
});

describe('folder structure: the source folder', () => {
  it('uses a custom srcDir, and says when it is missing', async () => {
    const config = { appFiles: 'root', srcDir: 'app/src' };

    expect(await run({ 'app/src/components/': '' }, config)).toEqual([]);
    expect(summary(await run({ 'src/components/': '' }, config))).toEqual(['error src-missing app/src']);
  });
});
