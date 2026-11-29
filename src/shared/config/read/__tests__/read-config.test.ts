import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readOptional } from '../../../files.js';
import { IssueError } from '../../../issues.js';
import { CONFIG_FILE } from '../../defaults.js';
import { readConfig } from '../read-config.js';

vi.mock('../../../files.js', () => ({ readOptional: vi.fn() }));

const ROOT = path.join('projects', 'app');

/** Makes the config file hold `content`; undefined stands for no file. */
function givenFile(content: string | undefined): void {
  vi.mocked(readOptional).mockResolvedValue(content);
}

beforeEach(() => {
  vi.mocked(readOptional).mockReset();
});

describe('readConfig without a file', () => {
  it('gives undefined', async () => {
    givenFile(undefined);

    expect(await readConfig(ROOT)).toBeUndefined();
  });

  it('asks once, for the config file in the given root', async () => {
    givenFile(undefined);

    await readConfig(ROOT);

    expect(readOptional).toHaveBeenCalledExactlyOnceWith(path.join(ROOT, CONFIG_FILE));
  });
});

describe('readConfig with a readable file', () => {
  it('gives the content as it was read, and its values, nested ones included', async () => {
    const content = '{\r\n\t"srcDir": "app",\r\n\t"imports": { "featuresImportApp": true }\r\n}\r\n';
    givenFile(content);

    expect(await readConfig(ROOT)).toEqual({ content, values: { srcDir: 'app', imports: { featuresImportApp: true } } });
  });

  it('gives empty values for an empty object', async () => {
    givenFile('{}');

    expect(await readConfig(ROOT)).toEqual({ content: '{}', values: {} });
  });

  it("doesn't validate: wrong values and unknown keys come back as written", async () => {
    givenFile('{ "framework": "angular", "nope": 1 }');

    expect((await readConfig(ROOT))?.values).toEqual({ framework: 'angular', nope: 1 });
  });

  it('parses a file with a byte-order mark, and keeps the mark in the content', async () => {
    const content = '\uFEFF{ "featureNaming": "camelCase" }';
    givenFile(content);

    expect(await readConfig(ROOT)).toEqual({ content, values: { featureNaming: 'camelCase' } });
  });
});

describe('readConfig with a corrupted file', () => {
  it('throws an IssueError saying where the JSON breaks', async () => {
    givenFile('{ "srcDir": ');

    const error = await readConfig(ROOT).catch((thrown: unknown) => thrown);

    expect(error).toBeInstanceOf(IssueError);
    expect((error as IssueError).issues).toEqual([
      { severity: 'error', code: 'config-invalid-json', path: CONFIG_FILE, message: expect.stringContaining(`${CONFIG_FILE} is not valid JSON: `) },
    ]);
  });

  it('throws on an empty file', async () => {
    givenFile('');

    await expect(readConfig(ROOT)).rejects.toMatchObject({ issues: [{ code: 'config-invalid-json' }] });
  });

  it.each([
    ['a comment', '{ "srcDir": "src" } // the code'],
    ['a trailing comma', '{ "srcDir": "src", }'],
  ])('throws on %s', async (_, content) => {
    givenFile(content);

    await expect(readConfig(ROOT)).rejects.toMatchObject({ issues: [{ code: 'config-invalid-json' }] });
  });

  it.each(['["src"]', '"src"', '1', 'null'])('throws on JSON that is not an object: %s', async (content) => {
    givenFile(content);

    await expect(readConfig(ROOT)).rejects.toMatchObject({ issues: [{ code: 'config-invalid', message: 'The config must be a JSON object.' }] });
  });
});

describe('readConfig when the file cannot be read', () => {
  it('passes the error on as it is', async () => {
    const error = Object.assign(new Error('permission denied'), { code: 'EACCES' });
    vi.mocked(readOptional).mockRejectedValue(error);

    await expect(readConfig(ROOT)).rejects.toBe(error);
  });
});
