import { describe, expect, it } from 'vitest';
import { initFolders } from '../init-folders.js';
import { contextFor, moved, selecting, typing } from '../../../../../test/init-context.js';

describe('initFolders', () => {
  it('asks for the source folder, then where the app lives, then about unknown folders', async () => {
    const order: string[] = [];
    const ask = typing();
    const { asked, select } = selecting();
    ask.mockImplementation(async (question, defaultValue) => (order.push(question.slice(0, 18)), defaultValue));
    asked.mockImplementation(async (question, _choices, preselected) => (order.push(question.slice(0, 18)), preselected!));

    await initFolders(await contextFor({}, { ask, select }));

    expect(order).toEqual(['Which folder holds', 'Where does the app', 'What should check ']);
  });

  it("doesn't ask a Next app where it lives, and moves nothing", async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ framework: 'next' }, { select });

    await initFolders(context);

    expect(asked).toHaveBeenCalledTimes(1);
    expect(context.updates).not.toHaveProperty('appFiles');
    expect(moved(context)).toEqual([]);
  });
});
