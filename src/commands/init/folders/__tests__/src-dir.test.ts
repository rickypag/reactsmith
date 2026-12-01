import { describe, expect, it } from 'vitest';
import { decideSrcDir } from '../src-dir.js';
import { contextFor, PROJECT, typing } from '../../../../../test/init-context.js';

const QUESTION = 'Which folder holds your code? ReactSmith checks and changes only what is inside it.';

const CODE = { ...PROJECT, 'code/main.tsx': '' };

describe('decideSrcDir asks', () => {
  it('with src as the default, and writes nothing for it', async () => {
    const ask = typing();
    const context = await contextFor({}, { ask });

    await decideSrcDir(context);

    expect(ask).toHaveBeenCalledExactlyOnceWith(QUESTION, 'src');
    expect(context.updates).not.toHaveProperty('srcDir');
  });

  it('writes another folder, tidied, and uses it', async () => {
    const context = await contextFor({}, { ask: typing('./code/') }, CODE);

    await decideSrcDir(context);

    expect(context.updates.srcDir).toBe('code');
    expect(context.config.srcDir).toBe('code');
  });

  it.each([
    ['does not exist', 'nope'],
    ['is a file', 'package.json'],
    ['is outside the project', '../x'],
  ])('again when the answer %s, saying so', async (_, answer) => {
    const ask = typing(answer, 'code');
    const context = await contextFor({}, { ask }, CODE);

    await decideSrcDir(context);

    expect(ask).toHaveBeenLastCalledWith(`"${answer}" is not a folder inside the project. ${QUESTION}`, 'src');
    expect(context.updates.srcDir).toBe('code');
  });

  it("with the config's value as the default", async () => {
    const ask = typing();

    await decideSrcDir(await contextFor({ srcDir: 'code' }, { ask }, CODE));

    expect(ask).toHaveBeenCalledWith(QUESTION, 'code');
  });

  it('writes src over a value the config has', async () => {
    const context = await contextFor({ srcDir: 'code' }, { ask: typing('src') }, CODE);

    await decideSrcDir(context);

    expect(context.updates.srcDir).toBe('src');
  });

  it('without a default on a wrong value, which the answer replaces', async () => {
    const ask = typing('src');
    const context = await contextFor({ srcDir: '../x' }, { ask });

    await decideSrcDir(context);

    expect(ask).toHaveBeenCalledWith(`The source folder in your config is not supported. ${QUESTION}`, '');
    expect(context.updates.srcDir).toBe('src');
  });
});

describe('decideSrcDir with nobody to ask', () => {
  it("takes the config's value", async () => {
    const context = await contextFor({ srcDir: 'code' }, {}, CODE);

    await decideSrcDir(context);

    expect(context.config.srcDir).toBe('code');
  });

  it("doesn't ask with --yes", async () => {
    const ask = typing('code');

    await decideSrcDir(await contextFor({}, { ask, yes: true }, CODE));

    expect(ask).not.toHaveBeenCalled();
  });

  it('stops without the folder', async () => {
    const context = await contextFor({}, {}, { 'package.json': '{}' });

    await expect(decideSrcDir(context)).rejects.toMatchObject({ issues: [{ code: 'src-missing' }] });
  });

  it('says how to keep a Next app in src', async () => {
    const context = await contextFor({ framework: 'next' }, {}, { 'package.json': '{}' });

    await expect(decideSrcDir(context)).rejects.toMatchObject({ issues: [{ hint: expect.stringContaining('create-next-app --src-dir') }] });
  });

  it('stops on a wrong value', async () => {
    const context = await contextFor({ srcDir: '../x' });

    await expect(decideSrcDir(context)).rejects.toMatchObject({ issues: [{ code: 'config-invalid' }] });
  });
});
