import path from 'node:path';
import { NEXT_APP_FOLDER } from '../../../shared/config/defaults.js';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import { globalStylesPath } from '../../../shared/styles/global.js';
import type { ChangeSet } from '../../../shared/changes.js';
import type { InitContext } from '../types.js';

const SCRIPTS = ['tsx', 'jsx', 'ts', 'js'];

/** The files that import the app's global styles: Vite's entry, the App component, and Next's root layout. */
export function entryFiles({ srcDir, folders }: ResolvedConfig): string[] {
  const app = folders.app ? [`${srcDir}/${folders.app}`] : [];

  return [
    ...SCRIPTS.map((extension) => `${srcDir}/main.${extension}`),
    ...SCRIPTS.map((extension) => `${srcDir}/${NEXT_APP_FOLDER}/layout.${extension}`),
    ...[srcDir, ...app].flatMap((dir) => SCRIPTS.map((extension) => `${dir}/App.${extension}`)),
  ];
}

/** The project path a specifier imports, when it is a file of the project: "./index.css", or through the alias. */
function importedFile(specifier: string, entryRel: string, { alias, srcDir }: ResolvedConfig): string | undefined {
  if (specifier.startsWith('.')) return path.posix.join(path.posix.dirname(entryRel), specifier);

  return alias && specifier.startsWith(`${alias}/`) ? `${srcDir}/${specifier.slice(alias.length + 1)}` : undefined;
}

/** The stylesheets the entry files import and that exist, CSS modules left out, in the order they are found. */
async function importedStylesheets(changes: ChangeSet, config: ResolvedConfig): Promise<string[]> {
  const found: string[] = [];

  for (const entryRel of entryFiles(config)) {
    const text = await changes.read(entryRel);
    if (text === undefined) continue;

    for (const [, specifier] of text.matchAll(/^\s*import\s+(?:[^'"]*\sfrom\s+)?['"]([^'"]+\.(?:css|scss|sass|less))['"]/gm)) {
      const fileRel = importedFile(specifier!, entryRel, config);

      if (fileRel && !/\.module\./.test(fileRel) && (await changes.read(fileRel)) !== undefined && !found.includes(fileRel)) found.push(fileRel);
    }
  }

  return found;
}

/** The global stylesheets the app imports, and where a new one goes: with the app's styles, else next to the entry. */
export async function detectGlobalStylesheets({ changes, config }: InitContext): Promise<{ found: string[]; fallback: string }> {
  return { found: await importedStylesheets(changes, config), fallback: globalStylesPath(config) ?? `${config.srcDir}/index.css` };
}
