import { CONFIG_FILE } from '../../../shared/config/defaults.js';
import type { AppFilesLocation, ResolvedConfig } from '../../../shared/config/types.js';
import { IssueError } from '../../../shared/issues.js';
import type { InitOptions } from '../types.js';

/** Where the App files should live: from the config, the option, the defaults, or the user. */
export async function decideAppFiles(config: ResolvedConfig, rootAppFiles: string[], options: InitOptions): Promise<AppFilesLocation> {
  if (config.appFiles) {
    if (options.appFiles && options.appFiles !== config.appFiles) {
      throw new IssueError({
        severity: 'error',
        code: 'app-files-conflict',
        path: CONFIG_FILE,
        message: `${CONFIG_FILE} already sets "appFiles" to "${config.appFiles}", but "${options.appFiles}" was requested.`,
        hint: `Change "appFiles" in ${CONFIG_FILE} if you want to switch.`,
      });
    }

    return config.appFiles;
  }

  if (options.appFiles) return options.appFiles;
  if (rootAppFiles.length === 0 || options.yes) return 'app';

  if (options.confirm) {
    const target = `${config.srcDir}/${config.folders.app ?? 'app'}/`;

    return (await options.confirm(`Move ${rootAppFiles.join(', ')} into ${target}?`)) ? 'app' : 'root';
  }

  throw new IssueError({
    severity: 'error',
    code: 'app-files-required',
    path: config.srcDir,
    message: `${rootAppFiles.join(', ')} ${rootAppFiles.length === 1 ? 'is' : 'are'} in ${config.srcDir}/ and "appFiles" is not set.`,
    hint: 'Pass --app-files app (move them into the app folder) or --app-files root (keep them), or --yes for the default (app).',
  });
}
