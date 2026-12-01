import type { UserConfig } from '../../../shared/config/types.js';
import { IssueError } from '../../../shared/issues.js';
import { planAppFilesMove } from '../../../shared/structure/app-files.js';
import { askChoice } from '../ask/ask-choice.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { appLocationQuestion, appLocationRequired } from './folders-messages.js';

/** Where the app lives: the app folder of the source folder, the source folder itself, or outside it. */
export type AppLocation = 'app' | 'src' | 'elsewhere';

const LOCATIONS: readonly AppLocation[] = ['app', 'src', 'elsewhere'];

/** What the config says: nothing without "appFiles", unless the app folder is turned off. */
export function currentAppLocation({ appFiles, folders }: Partial<UserConfig>): AppLocation | undefined {
  if (folders?.app === null) return 'elsewhere';
  if (appFiles === undefined) return undefined;

  return appFiles === 'app' ? 'app' : 'src';
}

/** The keys a location writes. The other entries of "folders" are kept. */
export function appLocationValues(location: AppLocation, { folders }: Partial<UserConfig>): Partial<UserConfig> {
  const appFiles = location === 'app' ? 'app' : 'root';

  if (location === 'elsewhere') return { appFiles, folders: { ...folders, app: null } };
  if (folders?.app !== null) return { appFiles };

  const { app: _off, ...others } = folders;

  return { appFiles, folders: others };
}

/** The location asked for with --app-files, else the one chosen. */
async function chooseAppLocation(context: InitContext): Promise<AppLocation | undefined> {
  const { options, values, issues, config } = context;

  if (options.appFiles) return options.appFiles === 'app' ? 'app' : 'src';

  // How each location is shown, by the folder it means.
  const shown: Record<AppLocation, string> = { app: `${config.srcDir}/${config.folders.app ?? 'app'}`, src: config.srcDir, elsewhere: 'elsewhere' };
  const current = currentAppLocation(values);
  const isCurrentWrong = issues.appFiles !== undefined;

  const answer = await askChoice(options, {
    choices: LOCATIONS.map((location) => shown[location]),
    current: current && shown[current],
    detected: undefined,
    fallback: shown.app,
    isCurrentWrong,
    question: () => appLocationQuestion(shown.app, isCurrentWrong),
  });

  return LOCATIONS.find((location) => shown[location] === answer);
}

/** Decides where the app lives. Choosing the app folder moves the App files there: the only files this step moves. */
export async function decideAppLocation(context: InitContext): Promise<void> {
  const location = await chooseAppLocation(context);

  if (!location) throw new IssueError(appLocationRequired());

  Object.assign(context.updates, appLocationValues(location, context.values));
  rebuildConfig(context);

  if (location === 'app') await planAppFilesMove(context.changes, context.config);
}
