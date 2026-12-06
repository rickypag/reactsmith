import { STYLE_PLACEMENTS, STYLE_NAME_PLACEHOLDER } from '../../defaults.js';
import type { Issue } from '../../../issues.js';
import { configError } from '../helpers/config-error.js';
import { formatList } from '../helpers/format-list.js';
import { isPlainObject } from '../helpers/is-plain-object.js';
import { unknownSubKeys } from '../helpers/unknown-keys.js';

/** A file name next to the component, named after it: "{Name}.module.css". */
export function isStyleFilePattern(value: unknown): value is string {
  if (typeof value !== 'string' || !value.startsWith(`${STYLE_NAME_PLACEHOLDER}.`)) return false;

  return /^(\.[\w-]+)*\.(css|scss|sass|less|ts|js)$/.test(value.slice(STYLE_NAME_PLACEHOLDER.length));
}

/** The path of a stylesheet inside the project, from its root, written with forward slashes: "src/index.css". */
export function isStylesheetPath(value: unknown): value is string {
  if (typeof value !== 'string' || /^[/\\]|\\|:|(^|\/)\.\.?(\/|$)/.test(value)) return false;

  return /\.(css|scss|sass|less)$/.test(value) && !/\.module\.[a-z]+$/.test(value);
}

/** A theme export: the file and the name, "src/theme.ts#theme". */
export function isThemeReference(value: unknown): value is string {
  if (typeof value !== 'string') return false;

  const [file, name, ...rest] = value.split('#');

  return rest.length === 0 && !!file && !!name && /^[A-Za-z_$][\w$]*$/.test(name) && /\.(ts|tsx|js|jsx|mts|mjs)$/.test(file) && !/^[/\\]|\\|:|(^|\/)\.\.?(\/|$)/.test(file);
}

/** "styling": where styles are written. null: chosen not to check styling. */
export function validateStylingChoice(value: unknown): Issue[] {
  if (value === undefined || value === null) return [];

  if (!isPlainObject(value)) return [configError('"styling" must be an object with "placement", or null to leave styling unchecked.')];

  const issues = unknownSubKeys(value, ['placement', 'file', 'global', 'theme'], 'styling');
  const { placement, file, global, theme } = value;

  if (typeof placement !== 'string' || !(STYLE_PLACEMENTS as readonly string[]).includes(placement)) {
    issues.push(configError(`"styling.placement" must be one of ${formatList(STYLE_PLACEMENTS)}.`));
  }

  const isFileMissing = placement === 'file' && file === undefined;

  if (isFileMissing || (file !== undefined && !isStyleFilePattern(file))) {
    issues.push(configError(`"styling.file" must be the name of a component's style file, e.g. "${STYLE_NAME_PLACEHOLDER}.module.css".`));
  }

  if (global !== undefined && !isStylesheetPath(global)) {
    issues.push(configError('"styling.global" must be the path of the global stylesheet from the project root, e.g. "src/index.css".'));
  }

  if (theme !== undefined && theme !== null && !isThemeReference(theme)) {
    issues.push(configError('"styling.theme" must be a file of the project and the name it exports, e.g. "src/theme.ts#theme", or null for no theme.'));
  }

  return issues;
}
