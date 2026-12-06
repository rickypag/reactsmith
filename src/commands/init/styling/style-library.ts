import { planGlobalStyles } from '../../../shared/styles/global.js';
import { planStyleableFiles } from '../../../shared/styles/styleable.js';
import type { InitContext } from '../types.js';
import { decideStyleLibrary } from './decide-style-library.js';

/** The library the commands write styles with, and their files. Returns the global styles it planned. */
export async function initStyleLibrary(context: InitContext) {
  await decideStyleLibrary(context);

  // The files the commands write styles with.
  if (!context.config.commands) return undefined;

  const globalStyles = await planGlobalStyles(context.changes, context.config);

  await planStyleableFiles(context.changes, context.config);

  return globalStyles;
}
