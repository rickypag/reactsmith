import path from 'node:path';
import type { ResolvedConfig } from '../../../shared/config/types.js';
import { listFiles, toRelative } from '../../../shared/files.js';
import type { InitContext } from '../types.js';

const STYLESHEET = /\.(css|scss|sass|less)$/;

/** A CSS variable being declared: "--color-primary: #fff;", also after a brace or another declaration. */
const DECLARATION = /(?:^|[{;])\s*--[\w-]+\s*:/m;

/** The folder the design values live in: the app's styles folder. Undefined when the app or its styles folder is off. */
export function sharedStylesFolder({ srcDir, folders, appFolders }: ResolvedConfig): string | undefined {
  if (!folders.app || !appFolders.styles) return undefined;

  return `${srcDir}/${folders.app}/${appFolders.styles}`;
}

/** The first stylesheet of the shared folder, or the global stylesheet, that declares a CSS variable. */
export async function findDeclaredVariables({ changes, config }: InitContext, folder: string): Promise<string | undefined> {
  const inFolder = (await listFiles(changes.resolve(folder))).map((file) => toRelative(changes.root, file)).filter((file) => STYLESHEET.test(file));

  for (const fileRel of [...(config.styling?.global ? [config.styling.global] : []), ...inFolder]) {
    if (DECLARATION.test((await changes.read(fileRel)) ?? '')) return fileRel;
  }

  return undefined;
}

/** The line importing the starter values from the global stylesheet. */
export function starterImport(globalRel: string, starterRel: string): string {
  const relative = path.posix.relative(path.posix.dirname(globalRel), starterRel);

  return `@import '${relative.startsWith('.') ? relative : `./${relative}`}';`;
}
