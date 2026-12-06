import { describe, expect, it } from 'vitest';
import { createProject } from '../../../../test/helpers.js';
import { testExamples } from '../../../../test/rules.js';
import { readConfig } from '../../../shared/config/read/read-config.js';
import { assertValidValues } from '../../../shared/config/validate/assert-valid-values.js';
import { codes, examples } from './examples.js';
import { checkStyles } from './styles.js';

describe('styles: examples', () => {
  testExamples(checkStyles, examples, codes);
});

describe('styles without the commands', () => {
  it('leaves media queries on the screen size alone', async () => {
    const root = await createProject(
      { 'src/app/components/TopBar/TopBar.module.css': '@media (max-width: 800px) {\n  .root {\n    display: none;\n  }\n}\n' },
      { appFiles: 'app' },
    );
    const file = await readConfig(root);

    expect(await checkStyles(root, assertValidValues({ ...file!.values, commands: false }))).toEqual([]);
    expect(await checkStyles(root, assertValidValues(file!.values))).toHaveLength(1);
  });
});
