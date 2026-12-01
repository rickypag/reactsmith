import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Select } from '../../../../core/command.js';
import { CONFIG_FILE } from '../../../../shared/config/defaults.js';
import { validateConfig } from '../../../../shared/config/validate/validate-config.js';
import { detectPackageManager } from '../../../../shared/dependencies.js';
import { createContext } from '../../context/create-context.js';
import type { InitContext, InitOptions } from '../../types.js';
import { detectRouter, type RouterDetection } from '../detect-router.js';
import { initRouting } from '../init-routing.js';
import { ROUTER_CHOICES, type RouterChoice } from '../router-choice.js';

vi.mock('../detect-router.js', () => ({ detectRouter: vi.fn() }));

vi.mock('../../../../shared/dependencies.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../shared/dependencies.js')>()),
  detectPackageManager: vi.fn(),
}));

const PLAIN = 'Which router does the project use?';
const MISMATCH = 'We detected react-router, but your config says none. Which one is right?';
const UNSUPPORTED = 'The router in your config is not supported. Choose one of these:';

const ROUTER = { library: 'react-router', version: 7, mode: 'data' } as const;

const FOUND: RouterDetection = { status: 'found', router: ROUTER };
const MISSING: RouterDetection = { status: 'missing' };
const OLD: RouterDetection = { status: 'unsupported', reason: 'React Router 6 is not supported yet (supported: 7)' };

/** The context of a project whose config file sets `values`. */
function contextWith(values: Record<string, unknown>, options: InitOptions = {}) {
  return createContext('project', options, validateConfig(values));
}

function givenDetected(detection: RouterDetection): void {
  vi.mocked(detectRouter).mockResolvedValue(detection);
}

/** A prompt that always answers `answer`, recording what it was asked. */
function answering(answer: RouterChoice) {
  const asked = vi.fn(async (_question: string, _choices: readonly string[], _preselected?: string) => answer);

  return { asked, select: asked as unknown as Select };
}

/** What init says about package.json. */
function aboutPackage({ changes }: InitContext) {
  return changes.actions.filter((action) => action.path === 'package.json').map(({ type, message }) => ({ type, message }));
}

beforeEach(() => {
  vi.mocked(detectRouter).mockReset();
  vi.mocked(detectPackageManager).mockResolvedValue('npm');
});

describe('initRouting with Next.js', () => {
  /** Runs the step, with a prompt that must stay unused. */
  async function run(detection: RouterDetection, values: Record<string, unknown> = {}) {
    givenDetected(detection);
    const { asked, select } = answering('react-router');
    const context = contextWith({ framework: 'next', ...values }, { select });

    await initRouting(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates).not.toHaveProperty('router');

    return context;
  }

  it('only reports the skipped step without any router', async () => {
    const context = await run(MISSING);

    expect(aboutPackage(context)).toEqual([{ type: 'skip', message: expect.stringContaining('Next.js project') }]);
    expect(context.notes).toEqual([]);
  });

  it.each([
    ['an installed router', FOUND],
    ['an unsupported version installed', OLD],
  ])('warns about %s', async (_, detection) => {
    const context = await run(detection);

    expect(context.notes).toMatchObject([{ severity: 'warning', code: 'router-ignored', path: 'package.json' }]);
  });

  it('warns about a router in the config, and leaves it there', async () => {
    const context = await run(MISSING, { router: ROUTER });

    expect(context.notes).toMatchObject([{ severity: 'warning', code: 'router-ignored', path: CONFIG_FILE }]);
    expect(context.values.router).toEqual(ROUTER);
    expect(context.config.router).toBeUndefined();
  });

  it("doesn't stop on a wrong router in the config", async () => {
    const context = await run(MISSING, { router: 'x' });

    expect(context.notes).toEqual([]);
  });
});

describe('initRouting asks', () => {
  it.each<[string, Record<string, unknown>, RouterDetection, string, RouterChoice | undefined]>([
    ['nothing in the config, React Router installed', {}, FOUND, PLAIN, 'react-router'],
    ['nothing in the config, nothing installed', {}, MISSING, PLAIN, 'none'],
    ['nothing in the config, an unsupported version installed', {}, OLD, PLAIN, 'none'],
    ['a router that is installed', { router: ROUTER }, FOUND, PLAIN, 'react-router'],
    ['a router that is not installed', { router: ROUTER }, MISSING, PLAIN, 'react-router'],
    ['no router, though one is installed', { router: null }, FOUND, MISMATCH, 'none'],
    ['no router, nothing installed', { router: null }, MISSING, PLAIN, 'none'],
    ['an unsupported value', { router: 'x' }, FOUND, UNSUPPORTED, undefined],
  ])('with %s', async (_, values, detection, question, preselected) => {
    givenDetected(detection);
    const { asked, select } = answering('none');

    await initRouting(contextWith(values, { select }));

    expect(asked).toHaveBeenCalledExactlyOnceWith(question, ROUTER_CHOICES, preselected);
  });
});

describe('initRouting with the answer', () => {
  it('writes and uses React Router when chosen', async () => {
    givenDetected(MISSING);
    const context = contextWith({}, { select: answering('react-router').select });

    await initRouting(context);

    expect(context.updates.router).toEqual(ROUTER);
    expect(context.config.router).toEqual(ROUTER);
  });

  it('writes null when none is chosen', async () => {
    givenDetected(FOUND);
    const context = contextWith({ router: ROUTER }, { select: answering('none').select });

    await initRouting(context);

    expect(context.updates.router).toBeNull();
    expect(context.config.router).toBeUndefined();
  });

  it('keeps the earlier decisions in the config', async () => {
    givenDetected(FOUND);
    const context = contextWith({ viewSuffix: 'Page' });
    context.updates.framework = 'vite';

    await initRouting(context);

    expect(context.config).toMatchObject({ framework: 'vite', viewSuffix: 'Page', router: ROUTER });
  });
});

describe('initRouting says what to do about the package', () => {
  it.each<[RouterChoice, string, RouterDetection, { type: string; message: string }[]]>([
    ['react-router', 'nothing', MISSING, [{ type: 'todo', message: 'install React Router: "npm install react-router"' }]],
    ['react-router', 'an unsupported version', OLD, [{ type: 'todo', message: 'upgrade React Router: "npm install react-router@7"' }]],
    ['none', 'nothing', MISSING, [{ type: 'skip', message: 'React Router not found, routing not configured. To use routing, run "npm install react-router", then "reactsmith init" again' }]],
    ['none', 'an unsupported version', OLD, [{ type: 'skip', message: `${OLD.status === 'unsupported' && OLD.reason}, routing not configured. To upgrade, run "npm install react-router@7", then "reactsmith init" again` }]],
    ['react-router', 'React Router 7', FOUND, []],
    ['none', 'React Router 7', FOUND, []],
  ])('when %s is chosen and %s is installed', async (choice, _, detection, actions) => {
    givenDetected(detection);
    const context = contextWith({}, { select: answering(choice).select });

    await initRouting(context);

    expect(aboutPackage(context)).toEqual(actions);
  });
});

describe('initRouting with nobody to ask', () => {
  it.each<[string, Record<string, unknown>, RouterDetection, typeof ROUTER | null]>([
    ['remembers "none" when React Router is installed', { router: null }, FOUND, null],
    ['uses the installed React Router when the config says nothing', {}, FOUND, ROUTER],
    ['chooses none when nothing says anything', {}, MISSING, null],
  ])('%s', async (_, values, detection, written) => {
    givenDetected(detection);
    const context = contextWith(values);

    await initRouting(context);

    expect(context.updates.router).toEqual(written);
  });

  it("doesn't ask with --yes", async () => {
    givenDetected(FOUND);
    const { asked, select } = answering('none');
    const context = contextWith({}, { select, yes: true });

    await initRouting(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates.router).toEqual(ROUTER);
  });

  it('stops on an unsupported value', async () => {
    givenDetected(FOUND);
    const context = contextWith({ router: 'x' });

    await expect(initRouting(context)).rejects.toMatchObject({ issues: [{ code: 'config-invalid' }] });
    expect(context.updates).not.toHaveProperty('router');
  });
});
