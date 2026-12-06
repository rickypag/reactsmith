import { LAYOUT_LIBRARIES, LAYOUT_PRESETS } from '../config/defaults.js';
import { dependencyMajor } from '../dependencies.js';

/** The first UI library with a layout preset that the project depends on. */
export async function detectLayoutLibrary(root: string): Promise<(typeof LAYOUT_LIBRARIES)[number] | undefined> {
  for (const library of LAYOUT_LIBRARIES) {
    if ((await dependencyMajor(root, library)) !== undefined) return library;
  }
  return undefined;
}

/**
 * The layout components for the project: the preset of the UI library it uses. Undefined when no supported library is
 * installed (the HTML default applies).
 */
export async function detectLayoutComponents(root: string): Promise<Record<string, string[]> | undefined> {
  const library = await detectLayoutLibrary(root);
  if (!library) return undefined;
  return Object.fromEntries(Object.entries(LAYOUT_PRESETS[library]).map(([source, names]) => [source, [...names]]));
}
