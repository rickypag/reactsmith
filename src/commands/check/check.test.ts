import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FOLDER_CONTENTS } from '../../shared/tree/default.js';
import type { FolderContent } from '../../shared/tree/types.js';
import { exists } from '../../shared/files.js';

const CHECK_DIR = path.dirname(fileURLToPath(import.meta.url));

/** The rule that checks inside each kind of folder; null for the folders the check leaves alone. */
const OWNERS: Record<FolderContent, string | null> = {
  app: 'folder-structure',
  features: 'folder-structure',
  views: 'views',
  components: 'components',
  layouts: 'layouts',
  code: 'code-folders',
  free: null,
  next: 'next-app',
};

/** The rules the project has: the folders with examples, since every rule has its own. */
async function ruleFolders(): Promise<string[]> {
  const folders = (await readdir(CHECK_DIR, { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const withExamples = await Promise.all(folders.map(async (name) => ((await exists(path.join(CHECK_DIR, name, 'examples.ts'))) ? name : undefined)));

  return withExamples.filter((name): name is string => name !== undefined).sort();
}

/** The rules the check runs: the ones check.ts imports. */
async function rulesRun(): Promise<string[]> {
  const flow = await readFile(path.join(CHECK_DIR, 'check.ts'), 'utf8');

  return [...flow.matchAll(/from '\.\/([\w-]+)\/\1\.js'/g)].map((match) => match[1]!).sort();
}

async function codesOf(rule: string): Promise<readonly string[]> {
  const { codes } = (await import(`./${rule}/examples.ts`)) as { codes: readonly string[] };

  return codes;
}

describe('rules', () => {
  it('has a folder for every rule the check runs, and runs every folder', async () => {
    expect(await rulesRun()).toEqual(await ruleFolders());
  });

  it('gives every code to exactly one rule', async () => {
    const owners = new Map<string, string[]>();
    for (const name of await ruleFolders()) for (const code of await codesOf(name)) owners.set(code, [...(owners.get(code) ?? []), name]);
    expect([...owners].filter(([, rules]) => rules.length > 1)).toEqual([]);
  });

  it('gives every kind of folder of the tree a rule that checks inside it', async () => {
    const names = await rulesRun();
    const kinds = new Set<FolderContent>([...Object.values(FOLDER_CONTENTS), 'free', 'next']);

    for (const kind of kinds) {
      const owner = OWNERS[kind];
      if (owner !== null) expect(names).toContain(owner);
    }
  });
});
