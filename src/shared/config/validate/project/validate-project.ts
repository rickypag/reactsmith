import { FRAMEWORKS } from '../../defaults.js';
import { validateEnum } from '../helpers/validate-enum.js';
import type { ConfigIssues } from '../types.js';
import { validateAlias } from './alias.js';
import { validateCommands } from './commands.js';
import { validateI18n } from './i18n.js';
import { validateIcons } from './icons.js';
import { validateSrcDir } from './src-dir.js';

/** The project as a whole: what it is built with, where its code is, and its libraries. */
export function validateProject(values: Record<string, unknown>): ConfigIssues {
  return {
    framework: validateEnum(values.framework, 'framework', FRAMEWORKS),
    srcDir: validateSrcDir(values.srcDir),
    alias: validateAlias(values.alias),
    icons: validateIcons(values.icons),
    i18n: validateI18n(values.i18n),
    commands: validateCommands(values.commands),
  };
}
