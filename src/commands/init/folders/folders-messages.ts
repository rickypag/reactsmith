import { CONFIG_FILE, UNKNOWN_FOLDER_POLICIES } from '../../../shared/config/defaults.js';
import { isNext } from '../../../shared/framework/is-next.js';
import type { Issue } from '../../../shared/issues.js';
import { srcMissingIssue } from '../../../shared/structure/app-files.js';
import type { InitContext } from '../types.js';

function wrongValue(key: string, hint: string): Issue {
  return { severity: 'error', code: 'config-invalid', path: CONFIG_FILE, message: `"${key}" in ${CONFIG_FILE} is not supported.`, hint };
}

/** How to ask for the source folder; `rejected` is the answer just given, when it wasn't one. */
export function srcDirQuestion({ issues }: InitContext, rejected: string | undefined): string {
  const question = 'Which folder holds your code? ReactSmith checks and changes only what is inside it.';

  if (rejected !== undefined) return `"${rejected}" is not a folder inside the project. ${question}`;

  return issues.srcDir ? `The source folder in your config is not supported. ${question}` : question;
}

/** Why init stops on the source folder when it can't ask for it. */
export function srcDirStops({ config, issues }: InitContext, preselected: string | undefined): Issue {
  if (preselected === undefined) return issues.srcDir?.[0] ?? wrongValue('srcDir', 'Set "srcDir" to the folder of your code.');

  const missing = srcMissingIssue({ ...config, srcDir: preselected });

  if (!isNext(config)) return missing;

  // ReactSmith works in srcDir, so a Next app keeps its code there: in src/app, not in app/ at the root.
  return {
    ...missing,
    hint: `Keep the Next.js app in ${preselected}/ ("create-next-app --src-dir", or move app/ into ${preselected}/app/), or set "srcDir" in ${CONFIG_FILE}.`,
  };
}

export function appLocationQuestion(appFolder: string, isCurrentWrong: boolean): string {
  const moves = `Choosing ${appFolder} moves the App files (App.tsx, App.css) there.`;
  const question = isCurrentWrong ? 'The App files location in your config is not supported. Where does the app live?' : 'Where does the app live?';

  return `${question} ${moves}`;
}

export function appLocationRequired(): Issue {
  return wrongValue('appFiles', 'Set "appFiles" to "app" or "root", or run init in a terminal to choose.');
}

export function unknownFoldersQuestion(isCurrentWrong: boolean): string {
  const question = 'What should check do with a folder outside the structure?';

  return isCurrentWrong ? `The "unknownFolders" in your config is not supported. ${question}` : question;
}

export function unknownFoldersRequired(): Issue {
  const policies = UNKNOWN_FOLDER_POLICIES.map((policy) => `"${policy}"`).join(', ');

  return wrongValue('unknownFolders', `Set it to one of ${policies}, or run init in a terminal to choose.`);
}
