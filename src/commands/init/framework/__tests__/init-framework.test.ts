import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Select } from '../../../../core/command.js';
import { FRAMEWORKS } from '../../../../shared/config/defaults.js';
import type { Framework } from '../../../../shared/config/types.js';
import { validateConfig } from '../../../../shared/config/validate/validate-config.js';
import { detectFramework } from '../../../../shared/framework/detect.js';
import { createContext } from '../../context/create-context.js';
import type { InitOptions } from '../../types.js';
import { initFramework } from '../init-framework.js';

vi.mock('../../../../shared/framework/detect.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../shared/framework/detect.js')>()),
  detectFramework: vi.fn(),
}));

const PLAIN = 'Which framework does the project use?';
const MISMATCH = 'We detected vite, but your config says next. Which one is right?';
const UNSUPPORTED = 'The framework in your config is not supported. Choose one of these:';

const ROUTER = { library: 'react-router', version: 7, mode: 'data' };

/** The context of a project whose config file sets `values`. */
function contextWith(values: Record<string, unknown>, options: InitOptions = {}) {
  return createContext('project', options, validateConfig(values));
}

function givenDetected(framework: Framework | undefined): void {
  vi.mocked(detectFramework).mockResolvedValue(framework);
}

/** A prompt that always answers `answer`, recording what it was asked. */
function answering(answer: Framework) {
  const asked = vi.fn(async (_question: string, _choices: readonly string[], _preselected?: string) => answer);

  return { asked, select: asked as unknown as Select };
}

beforeEach(() => {
  vi.mocked(detectFramework).mockReset();
});

describe('initFramework asks', () => {
  it.each<[string, Record<string, unknown>, Framework | undefined, string, Framework | undefined]>([
    ['nothing in the config, detected', {}, 'vite', PLAIN, 'vite'],
    ['nothing in the config, nothing detected', {}, undefined, PLAIN, undefined],
    ['a config value that detection confirms', { framework: 'next' }, 'next', PLAIN, 'next'],
    ['a config value, nothing detected', { framework: 'next' }, undefined, PLAIN, 'next'],
    ['a config value that detection contradicts', { framework: 'next' }, 'vite', MISMATCH, 'next'],
    ['an unsupported value, though one is detected', { framework: 'angular' }, 'vite', UNSUPPORTED, undefined],
    ['an unsupported value, nothing detected', { framework: 'angular' }, undefined, UNSUPPORTED, undefined],
  ])('with %s', async (_, values, detected, question, preselected) => {
    givenDetected(detected);
    const { asked, select } = answering('vite');

    await initFramework(contextWith(values, { select }));

    expect(asked).toHaveBeenCalledExactlyOnceWith(question, FRAMEWORKS, preselected);
  });
});

describe('initFramework with the answer', () => {
  it('writes and uses the answer, not the default', async () => {
    givenDetected('vite');
    const context = contextWith({}, { select: answering('next').select });

    await initFramework(context);

    expect(context.updates).toEqual({ framework: 'next' });
    expect(context.config.framework).toBe('next');
  });

  it("changes the defaults with the framework: a Next app's app folder is the shell", async () => {
    givenDetected('vite');
    const context = contextWith({}, { select: answering('next').select });

    await initFramework(context);

    expect(context.config.folders.app).toBe('shell');
  });

  it('keeps the other values of the file in the config', async () => {
    givenDetected('vite');
    const context = contextWith({ viewSuffix: 'Page' }, { select: answering('vite').select });

    await initFramework(context);

    expect(context.config.viewSuffix).toBe('Page');
  });

  it('is not affected by another wrong value', async () => {
    givenDetected('vite');
    const { asked, select } = answering('vite');
    const context = contextWith({ viewSuffix: 'Big View' }, { select });

    await initFramework(context);

    expect(asked).toHaveBeenCalledExactlyOnceWith(PLAIN, FRAMEWORKS, 'vite');
    expect(context.updates).toEqual({ framework: 'vite' });
  });
});

describe('initFramework with nobody to ask', () => {
  it('keeps the config value when detection differs', async () => {
    givenDetected('vite');
    const context = contextWith({ framework: 'next' });

    await initFramework(context);

    expect(context.updates).toEqual({ framework: 'next' });
  });

  it('uses the detected framework when the config has none', async () => {
    givenDetected('next');
    const context = contextWith({});

    await initFramework(context);

    expect(context.updates).toEqual({ framework: 'next' });
  });

  it("doesn't ask with --yes", async () => {
    givenDetected('vite');
    const { asked, select } = answering('next');
    const context = contextWith({}, { select, yes: true });

    await initFramework(context);

    expect(asked).not.toHaveBeenCalled();
    expect(context.updates).toEqual({ framework: 'vite' });
  });

  it('stops without any framework', async () => {
    givenDetected(undefined);
    const context = contextWith({});

    await expect(initFramework(context)).rejects.toMatchObject({ issues: [{ code: 'framework-required' }] });
    expect(context.updates).toEqual({});
  });

  it('stops on an unsupported value, though one is detected', async () => {
    givenDetected('vite');
    const context = contextWith({ framework: 'angular' });

    await expect(initFramework(context)).rejects.toMatchObject({ issues: [{ code: 'config-invalid' }] });
    expect(context.updates).toEqual({});
  });
});

// Until init has a routing step, which removes the router a Next app can't have.
describe('initFramework with a router in the file', () => {
  it('stops when next is chosen', async () => {
    givenDetected('vite');
    const context = contextWith({ framework: 'vite', router: ROUTER }, { select: answering('next').select });

    await expect(initFramework(context)).rejects.toMatchObject({
      issues: [{ message: '"router" cannot be set when "framework" is "next": Next.js routes the pages itself.' }],
    });
  });
});
