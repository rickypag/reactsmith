import { describe, expect, it } from 'vitest';
import { contextFor, PROJECT, selecting, typing } from '../../../../../test/init-context.js';
import { validateConfig } from '../../../../shared/config/validate/validate-config.js';
import { initGlobalStylesheet } from '../init-global-stylesheet.js';

const STYLING = { placement: 'file', file: '{Name}.module.css' };

const MAIN = "import './index.css';\nimport App from './App';\n";

const VITE = { ...PROJECT, 'src/main.tsx': MAIN, 'src/index.css': 'body {}\n' };

const planned = ({ changes }: { changes: { actions: { type: string; path: string; message: string }[] } }) => changes.actions.map(({ type, path }) => `${type} ${path}`);

describe('initGlobalStylesheet', () => {
  it('does nothing while styling is not checked', async () => {
    const { asked, select } = selecting();
    const context = await contextFor({}, { select }, VITE);

    await initGlobalStylesheet(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates).not.toHaveProperty('styling');
  });

  it('asks about the stylesheet the app imports, and keeps the rest of the styling', async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ styling: STYLING }, { select }, VITE);

    await initGlobalStylesheet(context);

    expect(asked).toHaveBeenCalledWith('Which stylesheet holds the global styles of the app?', ['src/index.css'], 'src/index.css');
    expect(context.updates.styling).toEqual({ ...STYLING, global: 'src/index.css' });
    expect(context.config.styling?.global).toBe('src/index.css');
    expect(planned(context)).toEqual([]);
  });

  it('offers every global stylesheet the entry files import, leaving out CSS modules and missing files', async () => {
    const tree = { ...VITE, 'src/main.tsx': "import './index.css';\nimport './reset.css';\nimport './gone.css';\nimport s from './App.module.css';\n", 'src/reset.css': '', 'src/App.module.css': '' };
    const { asked, select } = selecting();
    const context = await contextFor({ styling: STYLING }, { select }, tree);

    await initGlobalStylesheet(context);

    expect(asked.mock.calls[0]![1]).toEqual(['src/index.css', 'src/reset.css']);
  });

  it("says when the config doesn't match the app", async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ styling: { ...STYLING, global: 'src/old.css' } }, { select }, VITE);

    await initGlobalStylesheet(context);

    expect(asked.mock.calls[0]![0]).toBe('Your config says src/old.css, but the app imports src/index.css. Which one holds the global styles?');
    expect(asked.mock.calls[0]![2]).toBe('src/old.css');
  });

  it('creates an empty one when the app imports none, and says to import it', async () => {
    const ask = typing('src/styles.css');
    const context = await contextFor({ styling: STYLING }, { ask }, { ...PROJECT, 'src/main.tsx': 'import App from "./App";\n' });

    await initGlobalStylesheet(context);

    expect(ask).toHaveBeenCalledWith(expect.stringContaining('imports no global stylesheet'), 'src/app/styles/global.css');
    expect(context.updates.styling).toEqual({ ...STYLING, global: 'src/styles.css' });
    expect(context.changes.actions).toEqual([
      { type: 'create', path: 'src/styles.css', message: 'global styles' },
      { type: 'todo', path: 'src/main.tsx', message: "import the global styles: import './styles.css';" },
    ]);
  });

  it('asks again for a path that is not a stylesheet', async () => {
    const ask = typing('src/styles', '../x.css', 'src/app.css');
    const context = await contextFor({ styling: STYLING }, { ask });

    await initGlobalStylesheet(context);

    expect(ask).toHaveBeenCalledTimes(3);
    expect(context.updates.styling).toMatchObject({ global: 'src/app.css' });
  });

  it('creates the default one when nobody can be asked', async () => {
    const context = await contextFor({ styling: STYLING }, { yes: true });

    await initGlobalStylesheet(context);

    expect(context.updates.styling).toMatchObject({ global: 'src/app/styles/global.css' });
    expect(planned(context)).toEqual(['create src/app/styles/global.css', 'todo src/App.tsx']);
    expect(context.changes.actions.at(-1)?.message).toBe("import the global styles: import './app/styles/global.css';");
  });

  it('leaves creating the global styles to the commands', async () => {
    const context = await contextFor({ styling: STYLING, commands: true }, { yes: true });

    await initGlobalStylesheet(context);

    expect(context.updates.styling).toMatchObject({ global: 'src/app/styles/global.css' });
    expect(planned(context)).toEqual([]);
  });
});

describe('the "global" key of styling', () => {
  const issues = (global: unknown) => validateConfig({ styling: { ...STYLING, global } }).issues.styling ?? [];

  it.each(['src/index.css', 'src/app/styles/global.scss'])('accepts %s', (path) => {
    expect(issues(path)).toEqual([]);
  });

  it.each(['index', '/src/index.css', '../index.css', 'src\\index.css', 'src/Card.module.css', 3])('refuses %s', (path) => {
    expect(issues(path)).toHaveLength(1);
  });
});
