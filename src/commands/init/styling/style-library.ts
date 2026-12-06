import { planStylesDecision } from '../../../shared/styles/detect.js';
import { planGlobalStyles } from '../../../shared/styles/global.js';
import { planStyleableFiles } from '../../../shared/styles/styleable.js';
import type { InitContext } from '../types.js';

/** The library the commands write styles with, and their files. Returns the global styles it planned. */
export async function initStyleLibrary(context: InitContext) {
  const { options, changes, updates, notes } = context;

  const decision = await planStylesDecision(changes, options.styles, options.yes ? undefined : options.confirm);
  notes.push(...decision.notes);

  if (decision.styles) {
    updates.styles = decision.styles;
    context.config = { ...context.config, styles: decision.styles };
  }

  // The files the commands write styles with.
  if (!context.config.commands) return undefined;

  const globalStyles = await planGlobalStyles(changes, context.config);

  await planStyleableFiles(changes, context.config);

  return globalStyles;
}
