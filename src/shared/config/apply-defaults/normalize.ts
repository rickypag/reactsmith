import { DEFAULT_ALIAS } from '../defaults.js';

/** "./app\src/" → "app/src"; "src" when not set. */
export function normalizeSrcDir(value: string | undefined): string {
  return (value ?? 'src').replace(/\\/g, '/').replace(/^\.\/+/, '').replace(/\/+$/, '');
}

export function normalizeFilePath(value: string): string {
  return value.replace(/\\/g, '/').replace(/^\.\/+/, '');
}

/** A file of the config: the default when not set, undefined when disabled with null. */
export function resolveFilePath(value: string | null | undefined, fallback: string): string | undefined {
  if (value === undefined) return fallback;

  return value === null ? undefined : normalizeFilePath(value);
}

/** The import alias: the default when not set, undefined when disabled with null. */
export function resolveAlias(value: unknown): string | undefined {
  if (value === null) return undefined;

  return typeof value === 'string' ? value : DEFAULT_ALIAS;
}
