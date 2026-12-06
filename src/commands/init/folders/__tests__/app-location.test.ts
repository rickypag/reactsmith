import { describe, expect, it } from 'vitest';
import type { UserConfig } from '../../../../shared/config/types.js';
import { appLocationValues, currentAppLocation, decideAppLocation, type AppLocation } from '../app-location.js';
import { contextFor, moved, PROJECT, selecting } from '../../../../../test/init-context.js';

const MOVES = 'Choosing src/app moves the App files (App.tsx, App.css) there.';

const CHOICES = ['src/app', 'src', 'elsewhere'];

describe('currentAppLocation', () => {
  it.each<[Partial<UserConfig>, AppLocation | undefined]>([
    [{}, undefined],
    [{ appFiles: 'app' }, 'app'],
    [{ appFiles: 'root' }, 'src'],
    [{ appFiles: 'root', folders: { app: null } }, 'elsewhere'],
    [{ folders: { app: 'core' } }, undefined],
  ])('reads %j as %s', (values, location) => {
    expect(currentAppLocation(values)).toBe(location);
  });
});

describe('appLocationValues', () => {
  it.each<[AppLocation, Partial<UserConfig>, Partial<UserConfig>]>([
    ['app', {}, { appFiles: 'app' }],
    ['src', {}, { appFiles: 'root' }],
    ['elsewhere', { folders: { hooks: 'h' } }, { appFiles: 'root', folders: { hooks: 'h', app: null } }],
    ['app', { folders: { app: null, hooks: 'h' } }, { appFiles: 'app', folders: { hooks: 'h' } }],
    ['src', { folders: { app: null } }, { appFiles: 'root', folders: {} }],
    ['app', { folders: { app: 'core' } }, { appFiles: 'app' }],
  ])('writes %s over %j as %j', (location, values, written) => {
    expect(appLocationValues(location, values)).toEqual(written);
  });
});

describe('decideAppLocation asks', () => {
  it('with src/app as the default', async () => {
    const { asked, select } = selecting();

    await decideAppLocation(await contextFor({}, { select }));

    expect(asked).toHaveBeenCalledExactlyOnceWith(`Where does the app live? ${MOVES}`, CHOICES, 'src/app');
  });

  it("with the config's location as the default", async () => {
    const { asked, select } = selecting();

    await decideAppLocation(await contextFor({ appFiles: 'root' }, { select }));

    expect(asked).toHaveBeenCalledWith(expect.any(String), CHOICES, 'src');
  });

  it("showing the config's folders", async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ srcDir: 'code', folders: { app: 'core' } }, { select }, { 'package.json': '{}', 'code/App.tsx': '' });

    await decideAppLocation(context);

    expect(asked).toHaveBeenCalledWith(expect.any(String), ['code/core', 'code', 'elsewhere'], 'code/core');
  });

  it('without a default on a wrong value', async () => {
    const { asked, select } = selecting('src');

    await decideAppLocation(await contextFor({ appFiles: 'x' }, { select }));

    expect(asked).toHaveBeenCalledWith(`The App files location in your config is not supported. Where does the app live? ${MOVES}`, CHOICES, undefined);
  });
});

describe('decideAppLocation with the answer', () => {
  it('moves the App files into the app folder when chosen', async () => {
    const context = await contextFor({}, { select: selecting('src/app').select });

    await decideAppLocation(context);

    expect(context.updates).toEqual({ appFiles: 'app' });
    expect(moved(context)).toEqual(['src/App.tsx']);
  });

  describe('with a router file at the top of the source folder', () => {
    const router = "import { createBrowserRouter } from 'react-router-dom';\nexport const router = createBrowserRouter([]);\n";

    it('moves it with the App files', async () => {
      const context = await contextFor({}, { select: selecting('src/app').select }, { 'package.json': '{}', 'src/App.tsx': '', 'src/router.tsx': router });

      await decideAppLocation(context);

      expect(moved(context)).toEqual(['src/App.tsx', 'src/router.tsx']);
    });

    it('leaves a file that creates no router', async () => {
      const context = await contextFor({}, { select: selecting('src/app').select }, { 'package.json': '{}', 'src/App.tsx': '', 'src/router.tsx': 'export const routes = [];' });

      await decideAppLocation(context);

      expect(moved(context)).toEqual(['src/App.tsx']);
    });

    it('leaves it when the app folder has its own', async () => {
      const context = await contextFor({}, { select: selecting('src/app').select }, { 'package.json': '{}', 'src/App.tsx': '', 'src/router.tsx': router, 'src/app/router.tsx': router });

      await decideAppLocation(context);

      expect(moved(context)).toEqual(['src/App.tsx']);
    });
  });

  it.each(['src', 'elsewhere'])('moves nothing for %s', async (answer) => {
    const context = await contextFor({}, { select: selecting(answer).select });

    await decideAppLocation(context);

    expect(context.config.appFiles).toBe('root');
    expect(moved(context)).toEqual([]);
  });

  it('turns the app folder off for elsewhere', async () => {
    const context = await contextFor({}, { select: selecting('elsewhere').select });

    await decideAppLocation(context);

    expect(context.config.folders.app).toBeUndefined();
  });

  it('never moves them back', async () => {
    const tree = { 'package.json': '{}', 'src/app/App.tsx': '' };
    const context = await contextFor({ appFiles: 'app' }, { select: selecting('src').select }, tree);

    await decideAppLocation(context);

    expect(moved(context)).toEqual([]);
  });
});

describe('decideAppLocation with nobody to ask', () => {
  it('takes src/app and moves the files', async () => {
    const context = await contextFor();

    await decideAppLocation(context);

    expect(moved(context)).toEqual(['src/App.tsx']);
  });

  it("keeps the config's location", async () => {
    const context = await contextFor({ appFiles: 'root' });

    await decideAppLocation(context);

    expect(context.updates).toEqual({ appFiles: 'root' });
    expect(moved(context)).toEqual([]);
  });

  it('takes --app-files over the config, without asking', async () => {
    const { asked, select } = selecting();
    const context = await contextFor({ appFiles: 'root' }, { appFiles: 'app', select }, PROJECT);

    await decideAppLocation(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates.appFiles).toBe('app');
  });

  it('stops on a wrong value, moving nothing', async () => {
    const context = await contextFor({ appFiles: 'x' });

    await expect(decideAppLocation(context)).rejects.toMatchObject({ issues: [{ code: 'config-invalid' }] });
    expect(moved(context)).toEqual([]);
  });
});
