import { describe, expect, it, vi } from 'vitest';
import { contextFor, PROJECT } from '../../../../../test/init-context.js';
import type { InitOptions } from '../../types.js';
import { initGlobalStylesheet } from '../init-global-stylesheet.js';
import { initSharedStyles } from '../init-shared-styles.js';
import { STARTER_VALUES } from '../starter-values.js';

const STYLING = { placement: 'file', file: '{Name}.module.css' };

const VITE = { ...PROJECT, 'src/main.tsx': "import './index.css';\n", 'src/index.css': 'body {}\n' };

/** Runs the global stylesheet step, then this one, as init does. */
async function run(values: Record<string, unknown>, tree: Record<string, string>, options: InitOptions = { yes: true }) {
  const context = await contextFor({ styling: STYLING, ...values }, options, tree);

  await initSharedStyles(context, await initGlobalStylesheet(context));

  return context;
}

const planned = ({ changes }: { changes: { actions: { type: string; path: string }[] } }) => changes.actions.map(({ type, path }) => `${type} ${path}`);

describe('initSharedStyles', () => {
  it('does nothing while styling is not checked', async () => {
    expect(planned(await run({ styling: undefined }, VITE))).toEqual([]);
  });

  it("offers the starter set once, and asks the app's own stylesheet to import it", async () => {
    const confirm = vi.fn(async () => true);
    const context = await run({}, VITE, { confirm });

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('src/app/styles/variables.css'));
    expect(context.changes.actions).toEqual([
      { type: 'create', path: 'src/app/styles/variables.css', message: expect.stringContaining('colors, text styles, spacing and radius') },
      { type: 'todo', path: 'src/index.css', message: "import the design values at the top of the file: @import './app/styles/variables.css';" },
    ]);
    expect(await context.changes.read('src/app/styles/variables.css')).toBe(STARTER_VALUES);
  });

  it('writes nothing when it is declined', async () => {
    expect(planned(await run({}, VITE, { confirm: async () => false }))).toEqual([]);
  });

  it('imports the starter in the stylesheet it creates', async () => {
    const context = await run({}, PROJECT);

    expect(planned(context)).toEqual(['create src/app/styles/global.css', 'todo src/App.tsx', 'create src/app/styles/variables.css']);
    expect(await context.changes.read('src/app/styles/global.css')).toContain("@import './variables.css';");
  });

  it.each([
    ['the global stylesheet', { 'src/index.css': ':root { --brand: red; }\n' }, 'src/index.css'],
    ['a file of the styles folder', { 'src/app/styles/colors.css': ':root {\n  --color-x: red;\n}\n' }, 'src/app/styles/colors.css'],
  ])('keeps the variables declared in %s', async (_, files, declared) => {
    const context = await run({}, { ...VITE, ...files });

    expect(context.changes.actions).toEqual([{ type: 'skip', path: declared, message: 'the design values are already CSS variables' }]);
  });

  it('keeps a variables file that exists', async () => {
    const context = await run({}, { ...VITE, 'src/app/styles/variables.css': '/* mine */\n' });

    expect(planned(context)).toEqual(['skip src/app/styles/variables.css']);
  });

  it('leaves the design values to the commands', async () => {
    expect(planned(await run({ commands: true }, VITE))).toEqual([]);
  });

  it('says so when the app has no styles folder', async () => {
    const context = await run({ appFolders: { styles: null } }, VITE);

    expect(context.changes.actions).toEqual([{ type: 'skip', path: 'src/index.css', message: expect.stringContaining('no styles folder') }]);
  });
});
