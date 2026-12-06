import { CONFIG_FILE, STYLE_NAME_PLACEHOLDER, TOOL_NAME } from '../../../shared/config/defaults.js';
import type { StyleLibrary, StylePlacement } from '../../../shared/config/types.js';
import type { Issue } from '../../../shared/issues.js';
import type { StylingChoice } from './styling-choice.js';

const PLACEMENT_OPTIONS = '"file": a style file per component; "const": a const at the top of the component file. Styles written in the element itself are always allowed.';

export function checkStylingQuestion(_current: StylingChoice | undefined, _detected: StylingChoice | undefined, isCurrentWrong: boolean): string {
  const question = 'Should check also verify how the app is styled?';

  return isCurrentWrong ? `The "styling" in your config is not supported. ${question}` : question;
}

export function placementQuestion(current: StylePlacement | undefined, detected: StylePlacement | undefined): string {
  if (current && detected && current !== detected) {
    return `Your code mostly uses "${detected}", but your config says "${current}". Which one is the standard? ${PLACEMENT_OPTIONS}`;
  }

  return `Where do the named styles of a component live? ${PLACEMENT_OPTIONS}`;
}

/** How to ask for the style file's name; `rejected` is the answer just given, when it wasn't one. */
export function styleFileQuestion(rejected: string | undefined): string {
  const question = `What is a component's style file called? ${STYLE_NAME_PLACEHOLDER} stands for the component's name.`;

  return rejected === undefined ? question : `"${rejected}" is not a style file name. ${question}`;
}

/** How to ask which stylesheet holds the global styles, given what the config says and what the app imports. */
export function globalStylesheetQuestion(current: string | undefined, detected: string | undefined): string {
  if (current && detected && current !== detected) {
    return `Your config says ${current}, but the app imports ${detected}. Which one holds the global styles?`;
  }

  return 'Which stylesheet holds the global styles of the app?';
}

/** How to ask where to create the global stylesheet; `rejected` is the answer just given, when it wasn't a stylesheet. */
export function newGlobalStylesheetQuestion(rejected: string | undefined): string {
  const question = 'The app imports no global stylesheet. Where should an empty one be created? Resets and design values go there.';

  return rejected === undefined ? question : `"${rejected}" is not a stylesheet path inside the project. ${question}`;
}

/** How to offer the starter design values. */
export function starterQuestion(starterRel: string): string {
  return `Add a starter set of design values (colors, text styles, spacing, radius) as CSS variables in ${starterRel}? You change them to match your design, and ReactSmith leaves them to you.`;
}

/** How to ask which export is the theme, given what the config says and what the code has. */
export function themeQuestion(current: string | undefined, _detected: string | undefined, found: string[]): string {
  if (current && current !== 'none' && !found.includes(current)) {
    return `Your config says the theme is ${current}, but the code has no such export. Which one is the theme?`;
  }

  return 'Which export is the theme of the app? Check warns about a name in a style that it does not have, such as \'primary.main\'.';
}

/** How to ask which library the commands write styles with. */
export function stylesQuestion(): string {
  return 'Tailwind is installed. How should the commands write styles? "css-modules": Name.module.css, plain CSS (recommended); "tailwind": Tailwind classes in Name.styles.ts.';
}

/** Why init stops when --styles asks for another library than the config's: existing styles are converted. */
export function stylesConflict(current: StyleLibrary, requested: StyleLibrary): Issue {
  return {
    severity: 'error',
    code: 'styles-conflict',
    path: CONFIG_FILE,
    message: `${CONFIG_FILE} already sets "styles" to "${current}", but "${requested}" was requested.`,
    hint: `Existing styles are converted with "${TOOL_NAME} style convert --to ${requested}", which also updates the config.`,
  };
}

/** What init says when it chose CSS Modules for a project that has Tailwind, without asking. */
export function tailwindInstalledNote(): Issue {
  return {
    severity: 'warning',
    code: 'styles-tailwind-installed',
    path: CONFIG_FILE,
    message: 'Tailwind is installed, but the styles are written as CSS Modules (Name.module.css): plain CSS, one rule per style.',
    hint: `To write Tailwind classes instead, set "styles": "tailwind" in ${CONFIG_FILE} before any style is written.`,
  };
}

/** Why init stops on a wrong "styling" when it can't ask for another. */
export function stylingRequired(): Issue {
  return {
    severity: 'error',
    code: 'config-invalid',
    path: CONFIG_FILE,
    message: `The "styling" in ${CONFIG_FILE} is not supported.`,
    hint: `Set "styling" in ${CONFIG_FILE} to null to leave styling unchecked, or run init in a terminal to choose.`,
  };
}
