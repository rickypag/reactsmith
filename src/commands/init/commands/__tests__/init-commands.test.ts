import { describe, expect, it } from 'vitest';
import { contextFor, PROJECT, selecting } from '../../../../../test/init-context.js';
import { initCommands } from '../init-commands.js';

const QUESTION = "Do you want ReactSmith's commands to build and change your project, or only check it? Without the commands, init changes none of your code.";
const CHOICES = ['check-only', 'commands'];

const WITH_TSCONFIG = { ...PROJECT, 'tsconfig.json': '{ "compilerOptions": {} }' };

describe('initCommands asks', () => {
  it.each<[string, Record<string, unknown>, string | undefined, string]>([
    ['nothing in the config', {}, 'check-only', QUESTION],
    ['the commands in the config', { commands: true }, 'commands', QUESTION],
    ['no commands in the config', { commands: false }, 'check-only', QUESTION],
    ['a wrong value', { commands: 'yes' }, undefined, `The "commands" in your config is not supported. ${QUESTION}`],
  ])('with %s', async (_, values, preselected, question) => {
    const { asked, select } = selecting('check-only');

    await initCommands(await contextFor(values, { select }));

    expect(asked).toHaveBeenCalledExactlyOnceWith(question, CHOICES, preselected);
  });
});

describe('initCommands with the answer', () => {
  it('enables the commands, writing it', async () => {
    const context = await contextFor({}, { select: selecting('commands').select });

    await initCommands(context);

    expect(context.updates.commands).toBe(true);
    expect(context.config.commands).toBe(true);
  });

  it("writes nothing for the default, check only, when the config doesn't have the key", async () => {
    const context = await contextFor({}, { select: selecting('check-only').select });

    await initCommands(context);

    expect(context.updates).not.toHaveProperty('commands');
    expect(context.config.commands).toBe(false);
  });

  it('writes false over a value the config has', async () => {
    const context = await contextFor({ commands: true }, { select: selecting('check-only').select });

    await initCommands(context);

    expect(context.updates.commands).toBe(false);
  });

  it('replaces a wrong value, even with check only', async () => {
    const context = await contextFor({ commands: 'yes' }, { select: selecting('check-only').select });

    await initCommands(context);

    expect(context.updates.commands).toBe(false);
  });
});

describe('initCommands with nobody to ask', () => {
  it.each<[string, Record<string, unknown>, boolean]>([
    ['check only without a value', {}, false],
    ['the config value, on', { commands: true }, true],
    ['the config value, off', { commands: false }, false],
  ])('takes %s', async (_, values, enabled) => {
    const context = await contextFor(values);

    await initCommands(context);

    expect(context.config.commands).toBe(enabled);
  });

  it('enables them with --commands, without asking', async () => {
    const { asked, select } = selecting('check-only');
    const context = await contextFor({ commands: false }, { commands: true, select });

    await initCommands(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates.commands).toBe(true);
  });

  it("doesn't ask with --yes", async () => {
    const { asked, select } = selecting('commands');

    await initCommands(await contextFor({}, { select, yes: true }));

    expect(asked).not.toHaveBeenCalled();
  });

  it('stops on a wrong value', async () => {
    const context = await contextFor({ commands: 'yes' });

    await expect(initCommands(context)).rejects.toMatchObject({ issues: [{ code: 'config-invalid' }] });
    expect(context.updates).toEqual({});
  });
});

describe('initCommands changes your project only for the commands', () => {
  it('sets up the alias they write imports with', async () => {
    const context = await contextFor({}, { commands: true }, WITH_TSCONFIG);

    await initCommands(context);

    expect(context.changes.pending().get('tsconfig.json')).toContain('"@/*"');
  });

  it('plans no change to your files without them', async () => {
    const context = await contextFor({}, {}, WITH_TSCONFIG);

    await initCommands(context);

    expect(context.changes.actions).toEqual([]);
  });

  it('records no alias for check only, which has none to set up', async () => {
    const context = await contextFor({}, {}, WITH_TSCONFIG);

    await initCommands(context);

    expect(context.updates.alias).toBeNull();
  });

  it('leaves the alias to the commands, when they are enabled', async () => {
    const context = await contextFor({}, { commands: true }, WITH_TSCONFIG);

    await initCommands(context);

    expect(context.updates).toEqual({ commands: true });
  });

  it('removes nothing when they are turned off', async () => {
    const context = await contextFor({ commands: true }, { select: selecting('check-only').select }, WITH_TSCONFIG);

    await initCommands(context);

    expect(context.changes.actions.filter((action) => action.type === 'delete')).toEqual([]);
  });
});
