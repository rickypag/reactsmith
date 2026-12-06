import { describe, expect, it } from 'vitest';
import { contextFor, PROJECT, selecting } from '../../../../../test/init-context.js';
import { validateConfig } from '../../../../shared/config/validate/validate-config.js';
import { initTheme } from '../init-theme.js';

const STYLING = { placement: 'file', file: '{Name}.module.css', global: 'src/index.css' };

const MUI = "import { createTheme } from '@mui/material/styles';\nexport const theme = createTheme({ palette: { primary: { main: '#06c' } } });\n";

const withTree = (files: Record<string, string>) => ({ ...PROJECT, ...files });

describe('initTheme', () => {
  it('does nothing while styling is not checked', async () => {
    const { asked, select } = selecting();
    const context = await contextFor({}, { select }, withTree({ 'src/theme.ts': MUI }));

    await initTheme(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates).not.toHaveProperty('styling');
  });

  it('asks nothing and saves nothing when the code has no theme', async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ styling: STYLING }, { select }, withTree({ 'src/Card.tsx': 'export const Card = () => null;\n' }));

    await initTheme(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates).not.toHaveProperty('styling');
  });

  it('asks about the theme it finds, keeping the rest of the styling', async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ styling: STYLING }, { select }, withTree({ 'src/theme.ts': MUI }));

    await initTheme(context);

    expect(asked).toHaveBeenCalledWith(expect.stringContaining('Which export is the theme'), ['src/theme.ts#theme', 'none'], 'src/theme.ts#theme');
    expect(context.updates.styling).toEqual({ ...STYLING, theme: 'src/theme.ts#theme' });
    expect(context.config.styling?.theme).toBe('src/theme.ts#theme');
  });

  it('puts what a theme function makes before what is only named like a theme', async () => {
    const files = {
      'src/colors.ts': 'export const colors = { primary: "#06c" };\n',
      'src/styles/mui.ts': 'export default responsiveFontSizes(createTheme({}));\n',
      'src/styles/chakra.ts': 'export const system = createSystem(defaultConfig, config);\n',
    };
    const { asked, select } = selecting();

    await initTheme(await contextFor({ styling: STYLING }, { select }, withTree(files)));

    expect(asked.mock.calls[0]![1]).toEqual(['src/styles/chakra.ts#system', 'src/styles/mui.ts#default', 'src/colors.ts#colors', 'none']);
  });

  it('leaves out what is not exported, not an object, or in tests and declarations', async () => {
    const files = {
      'src/a.ts': 'const theme = { a: 1 };\n',
      'src/b.ts': 'export const theme = getTheme();\n',
      'src/c.test.ts': 'export const theme = { a: 1 };\n',
      'src/d.d.ts': 'export const theme: { a: number };\n',
    };
    const { asked, select } = selecting();

    await initTheme(await contextFor({ styling: STYLING }, { select }, withTree(files)));

    expect(asked).not.toHaveBeenCalled();
  });

  it('records that there is no theme when one is found and refused, and keeps asking the same way', async () => {
    const { select } = selecting('none');
    const context = await contextFor({ styling: STYLING }, { select }, withTree({ 'src/theme.ts': MUI }));

    await initTheme(context);

    expect(context.updates.styling).toEqual({ ...STYLING, theme: null });

    const again = selecting();
    const rerun = await contextFor({ styling: { ...STYLING, theme: null } }, { select: again.select }, withTree({ 'src/theme.ts': MUI }));

    await initTheme(rerun);

    expect(again.asked.mock.calls[0]![2]).toBe('none');
  });

  it("says when the config's theme is not in the code, keeping it as the default", async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ styling: { ...STYLING, theme: 'src/old.ts#theme' } }, { select }, withTree({ 'src/theme.ts': MUI }));

    await initTheme(context);

    expect(asked.mock.calls[0]![0]).toBe('Your config says the theme is src/old.ts#theme, but the code has no such export. Which one is the theme?');
    expect(asked.mock.calls[0]![2]).toBe('src/old.ts#theme');
  });

  it('takes the first one it finds when nobody can be asked', async () => {
    const context = await contextFor({ styling: STYLING }, { yes: true }, withTree({ 'src/theme.ts': MUI }));

    await initTheme(context);

    expect(context.updates.styling).toMatchObject({ theme: 'src/theme.ts#theme' });
  });
});

describe('the "theme" key of styling', () => {
  const issues = (theme: unknown) => validateConfig({ styling: { ...STYLING, theme } }).issues.styling ?? [];

  it.each(['src/theme.ts#theme', 'src/styles/mui.tsx#default', null])('accepts %s', (theme) => {
    expect(issues(theme)).toEqual([]);
  });

  it.each(['src/theme.ts', 'theme#theme', '../theme.ts#theme', 'src/theme.ts#a#b', 'src/theme.ts#1x', 3])('refuses %s', (theme) => {
    expect(issues(theme)).toHaveLength(1);
  });
});
