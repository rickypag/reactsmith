import { describe, expect, it } from 'vitest';
import { contextFor, PROJECT } from '../../../../../test/init-context.js';
import { recordAlias } from '../record-alias.js';

/** A project whose tsconfig defines these paths. */
const withPaths = (paths: Record<string, string[]>, file = 'tsconfig.json') => ({ ...PROJECT, [file]: JSON.stringify({ compilerOptions: { paths } }) });

describe('recordAlias records the alias the project uses', () => {
  it.each([
    ['tsconfig.json', './src/*'],
    ['tsconfig.app.json', 'src/*'],
  ])('%s maps to the source folder as %s', async (file, target) => {
    const context = await contextFor({}, {}, withPaths({ '~/*': [target] }, file));

    await recordAlias(context);

    expect(context.updates.alias).toBe('~');
    expect(context.config.alias).toBe('~');
  });

  it("looking for the config's source folder", async () => {
    const context = await contextFor({ srcDir: 'code' }, {}, withPaths({ '#/*': ['./code/*'] }));

    await recordAlias(context);

    expect(context.updates.alias).toBe('#');
  });

  it.each([false, true])('with the commands %s', async (commands) => {
    const context = await contextFor({ commands }, {}, withPaths({ '~/*': ['./src/*'] }));

    await recordAlias(context);

    expect(context.updates.alias).toBe('~');
  });
});

describe('recordAlias writes nothing', () => {
  it.each<[string, Record<string, unknown>, Record<string, string>]>([
    ['for the default alias', { commands: false }, withPaths({ '@/*': ['./src/*'] })],
    ['for a path to another folder, with the commands', { commands: true }, withPaths({ '~/*': ['./lib/*'] })],
    ['without a tsconfig, with the commands', { commands: true }, PROJECT],
    ['when the config has an alias', { commands: false, alias: '#' }, withPaths({ '~/*': ['./src/*'] })],
    ['when the config disables it', { commands: false, alias: null }, withPaths({ '~/*': ['./src/*'] })],
    ['when the alias in the config is wrong', { commands: false, alias: '@/' }, PROJECT],
  ])('%s', async (_, values, tree) => {
    const context = await contextFor(values, {}, tree);

    await recordAlias(context);

    expect(context.updates).toEqual({});
  });
});

describe('recordAlias with the commands off and no alias in the project', () => {
  it.each<[string, Record<string, string>]>([
    ['without a tsconfig', PROJECT],
    ['with a tsconfig without paths', { ...PROJECT, 'tsconfig.json': '{ "compilerOptions": {} }' }],
    ['with a path to another folder', withPaths({ '~/*': ['./lib/*'] })],
  ])('records none %s, which is what check expects', async (_, tree) => {
    const context = await contextFor({ commands: false }, {}, tree);

    await recordAlias(context);

    expect(context.updates.alias).toBeNull();
    expect(context.config.alias).toBeUndefined();
  });
});
