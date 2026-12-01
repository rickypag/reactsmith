import { describe, expect, it } from 'vitest';
import { DEFAULT_COMPONENT_TYPES, UNKNOWN_FOLDER_POLICIES } from '../../../../shared/config/defaults.js';
import { decideUnknownFolders, recordComponentTypes } from '../other-folders.js';
import { contextFor, selecting } from '../../../../../test/init-context.js';

const QUESTION = 'What should check do with a folder outside the structure?';

describe('decideUnknownFolders', () => {
  it('asks with error as the default, and writes nothing for it', async () => {
    const { asked, select } = selecting();
    const context = await contextFor({}, { select });

    await decideUnknownFolders(context);

    expect(asked).toHaveBeenCalledExactlyOnceWith(QUESTION, UNKNOWN_FOLDER_POLICIES, 'error');
    expect(context.updates).toEqual({});
  });

  it('writes and uses another answer', async () => {
    const context = await contextFor({}, { select: selecting('warn').select });

    await decideUnknownFolders(context);

    expect(context.updates.unknownFolders).toBe('warn');
    expect(context.config.unknownFolders).toBe('warn');
  });

  it('writes error over a value the config has', async () => {
    const context = await contextFor({ unknownFolders: 'allow' }, { select: selecting('error').select });

    await decideUnknownFolders(context);

    expect(context.updates.unknownFolders).toBe('error');
  });

  it('replaces a wrong value, even with the default', async () => {
    const context = await contextFor({ unknownFolders: 'x' }, { select: selecting('error').select });

    await decideUnknownFolders(context);

    expect(context.updates.unknownFolders).toBe('error');
  });

  it('stops on a wrong value with nobody to ask', async () => {
    const context = await contextFor({ unknownFolders: 'x' });

    await expect(decideUnknownFolders(context)).rejects.toMatchObject({ issues: [{ code: 'config-invalid' }] });
  });
});

describe('recordComponentTypes', () => {
  it('writes the default types when the config has none', async () => {
    const context = await contextFor();

    recordComponentTypes(context);

    expect(context.updates.componentTypes).toEqual(DEFAULT_COMPONENT_TYPES);
  });

  it.each([
    ["the config's types", { actions: ['buttons'] }],
    ['a wrong value', 'x'],
  ])('leaves %s alone', async (_, componentTypes) => {
    const context = await contextFor({ componentTypes });

    recordComponentTypes(context);

    expect(context.updates).toEqual({});
  });
});
