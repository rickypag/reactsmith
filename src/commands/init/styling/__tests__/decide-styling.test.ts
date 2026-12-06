import { describe, expect, it } from 'vitest';
import { contextFor, PROJECT, selecting, typing } from '../../../../../test/init-context.js';
import { decideStyling } from '../decide-styling.js';

/** A prompt that gives the answers in turn, then takes the default. */
function choosing(...answers: string[]) {
  const { asked, select } = selecting();
  asked.mockImplementation(async (_question, _choices, preselected) => answers.shift() ?? preselected!);

  return { asked, select };
}

describe('decideStyling', () => {
  it('leaves styling unchecked by default, writing nothing', async () => {
    const context = await contextFor();

    await decideStyling(context);

    expect(context.updates).not.toHaveProperty('styling');
    expect(context.config.styling).toBeUndefined();
  });

  it('asks for the placement and the file name once styling is checked', async () => {
    const { asked, select } = choosing('check');
    const ask = typing('{Name}.styles.ts');
    const context = await contextFor({}, { select, ask });

    await decideStyling(context);

    expect(asked.mock.calls.map((call) => call[2])).toEqual(['skip', 'file']);
    expect(context.updates.styling).toEqual({ placement: 'file', file: '{Name}.styles.ts' });
    expect(context.config.styling).toEqual(context.updates.styling);
  });

  it('asks for no file name with another placement', async () => {
    const ask = typing();
    const context = await contextFor({}, { select: choosing('check', 'const').select, ask });

    await decideStyling(context);

    expect(ask).not.toHaveBeenCalled();
    expect(context.updates.styling).toEqual({ placement: 'const' });
  });

  it('asks again for a name that is not a style file', async () => {
    const ask = typing('styles.css', '{Name}.css');
    const context = await contextFor({}, { select: choosing('check').select, ask });

    await decideStyling(context);

    expect(ask).toHaveBeenCalledTimes(2);
    expect(ask.mock.calls[1]![0]).toContain('"styles.css" is not a style file name.');
    expect(context.updates.styling).toEqual({ placement: 'file', file: '{Name}.css' });
  });

  it('keeps the config as the defaults on a new run, and can turn the checks off', async () => {
    const styling = { placement: 'const' };
    const kept = await contextFor({ styling }, { yes: true });
    await decideStyling(kept);
    expect(kept.updates.styling).toEqual(styling);

    const off = await contextFor({ styling }, { select: choosing('skip').select });
    await decideStyling(off);
    expect(off.updates.styling).toBeNull();
    expect(off.config.styling).toBeUndefined();
  });

  it('stops on a wrong value when nobody can be asked', async () => {
    const context = await contextFor({ styling: { placement: 'x' } });

    await expect(decideStyling(context)).rejects.toMatchObject({ issues: [{ code: 'config-invalid' }] });
  });
});

describe('decideStyling detects the placement', () => {
  const card = (imports: string, element: string) => `${imports}\nexport const Card = ({ width }: { width: number }) => ${element};\n`;

  it.each([
    ['a CSS module', { 'src/Card.tsx': card("import styles from './Card.module.css';", '<div className={styles.root} />'), 'src/Card.module.css': '' }, { placement: 'file', file: '{Name}.module.css' }],
    ['a style file in TypeScript', { 'src/Card.tsx': card("import { styles } from './Card.styles';", '<div className={cx(styles.root)} />'), 'src/Card.styles.ts': '' }, { placement: 'file', file: '{Name}.styles.ts' }],
    ['a plain stylesheet', { 'src/Card.tsx': card("import './Card.css';", '<div className="card" />'), 'src/Card.css': '' }, { placement: 'file', file: '{Name}.css' }],
    ['a const at the top', { 'src/Card.tsx': card('const sx = { p: 2 };', '<div sx={sx} />') }, { placement: 'const' }],
    ['nothing but inline styles', { 'src/Card.tsx': card('', '<div className="p-2" style={{ margin: 8 }} />') }, { placement: 'file', file: '{Name}.module.css' }],
  ])('from %s', async (_, files, expected) => {
    const context = await contextFor({}, { select: choosing('check').select }, { ...PROJECT, ...files });

    await decideStyling(context);

    expect(context.updates.styling).toEqual(expected);
  });

  it('counts only named styles, not what is written in the element', async () => {
    const files = { 'src/Card.tsx': card('const sx = { p: 2 };', '<div sx={sx} style={{ width }}><b style={{ width: `${width}%` }} /></div>') };
    const context = await contextFor({}, { select: choosing('check').select }, { ...PROJECT, ...files });

    await decideStyling(context);

    expect(context.updates.styling).toEqual({ placement: 'const' });
  });

  it('says when the code differs from the config, keeping the config as the default', async () => {
    const { asked, select } = choosing();
    const files = { 'src/Card.tsx': card("import styles from './Card.module.css';", '<div className={styles.root} />'), 'src/Card.module.css': '' };
    const context = await contextFor({ styling: { placement: 'const' } }, { select }, { ...PROJECT, ...files });

    await decideStyling(context);

    expect(asked.mock.calls[1]![0]).toContain('Your code mostly uses "file", but your config says "const".');
    expect(context.updates.styling).toEqual({ placement: 'const' });
  });
});
