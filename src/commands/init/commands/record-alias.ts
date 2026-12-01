import { parse } from 'jsonc-parser';
import { TSCONFIG_FILES } from '../../../shared/alias/tsconfig.js';
import { DEFAULT_ALIAS } from '../../../shared/config/defaults.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';

/** The alias tsconfig maps to the source folder: "~" for "~/*": ["./src/*"]. */
async function detectAlias({ changes, config }: InitContext): Promise<string | undefined> {
  const targets = [`./${config.srcDir}/*`, `${config.srcDir}/*`];

  for (const file of TSCONFIG_FILES) {
    const text = await changes.read(file);
    if (text === undefined) continue;

    const tsconfig = parse(text, [], { allowTrailingComma: true }) as { compilerOptions?: { paths?: Record<string, string[]> } } | undefined;
    const found = Object.entries(tsconfig?.compilerOptions?.paths ?? {}).find(([key, paths]) => key.endsWith('/*') && paths.length === 1 && targets.includes(paths[0]!));

    if (found) return found[0].slice(0, -2);
  }

  return undefined;
}

/**
 * Records the alias the project already uses, so check can follow its imports. Not asked: tsconfig says it. With none
 * and without the commands, which are what set one up, the project has no alias: check expects none either.
 */
export async function recordAlias(context: InitContext): Promise<void> {
  if (context.values.alias !== undefined || context.issues.alias) return;

  const alias = await detectAlias(context);

  if (alias !== undefined) {
    if (alias !== DEFAULT_ALIAS) context.updates.alias = alias;
  } else if (!context.config.commands) {
    context.updates.alias = null;
  }

  rebuildConfig(context);
}
