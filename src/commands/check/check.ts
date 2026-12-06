import path from 'node:path';
import { exists } from '../../shared/files.js';
import { checkAlias } from './alias/alias.js';
import { checkApi } from './api/api.js';
import { checkAppFiles } from './app-files/app-files.js';
import { checkCodeFolders } from './code-folders/code-folders.js';
import { checkComponents } from './components/components.js';
import { checkConstants } from './constants/constants.js';
import { createContext } from './context/create-context.js';
import { finishCheck } from './context/results.js';
import { runRule } from './context/run-rule.js';
import { checkFeatures } from './features/features.js';
import { checkFilePlacement } from './file-placement/file-placement.js';
import { checkFolderStructure } from './folder-structure/folder-structure.js';
import { checkIcons } from './icons/icons.js';
import { checkImports } from './imports/imports.js';
import { checkLayouts } from './layouts/layouts.js';
import { checkMarkup } from './markup/markup.js';
import { checkMessages } from './messages/messages.js';
import { checkNextApp } from './next-app/next-app.js';
import { checkRouting } from './routing/routing.js';
import { checkStyles } from './styles/styles.js';
import { checkTokens } from './tokens/tokens.js';
import { checkTyping } from './typing/typing.js';
import type { CheckResult } from './types.js';
import { checkUnusedCode } from './unused/unused.js';
import { checkViews } from './views/views.js';

/**
 * Validates the project at `root` against its config, one rule at a time, and never modifies files. The order is the
 * order of the issues: the folders and files first, then each kind of thing the project is made of, then what applies
 * to any code. The lib folder is not checked: it holds plain code outside the UI, which ReactSmith doesn't manage.
 */
export async function runCheck(root: string): Promise<CheckResult> {
  const context = await createContext(root);

  // A config that is wrong or corrupted: the rules don't run.
  if (!context.config) return finishCheck(context);

  await runRule(context, checkFolderStructure);

  // Without srcDir, folder-structure has said so: there is nothing else to check.
  if (!(await exists(path.join(root, context.config.srcDir)))) return finishCheck(context);

  await runRule(context, checkAppFiles);

  await runRule(context, checkFilePlacement);

  await runRule(context, checkNextApp);

  await runRule(context, checkRouting);

  await runRule(context, checkViews);

  await runRule(context, checkComponents);

  await runRule(context, checkLayouts);

  await runRule(context, checkApi);

  await runRule(context, checkCodeFolders);

  await runRule(context, checkConstants);

  await runRule(context, checkFeatures);

  await runRule(context, checkImports);

  await runRule(context, checkTyping);

  await runRule(context, checkMarkup);

  await runRule(context, checkMessages);

  await runRule(context, checkStyles);

  await runRule(context, checkUnusedCode);

  await runRule(context, checkIcons);

  await runRule(context, checkTokens);

  await runRule(context, checkAlias);

  return finishCheck(context);
}
