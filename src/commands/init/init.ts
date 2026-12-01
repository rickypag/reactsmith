import { readConfig } from '../../shared/config/read/read-config.js';
import { validateConfig } from '../../shared/config/validate/validate-config.js';
import { initCommands } from './commands/init-commands.js';
import { initComponents } from './components/init-components.js';
import { createContext } from './context/create-context.js';
import { finishInit, stoppedResult } from './context/results.js';
import { stopOnUnaskedKeys } from './context/stop-on-unasked-keys.js';
import { initFolders } from './folders/init-folders.js';
import { initFramework } from './framework/init-framework.js';
import { initRouting } from './routing/init-routing.js';
import { initSkills } from './skills/init-skills.js';
import { initStyling } from './styling/init-styling.js';
import type { InitContext, InitOptions, InitResult } from './types.js';

/**
 * Sets up a project, one area at a time. The order matters: the framework shapes every area, and the App component
 * of the components step needs the files the folders step moves and the styles the styling step plans.
 */
export async function runInit(root: string, options: InitOptions = {}): Promise<InitResult> {
  let context: InitContext | undefined;

  try {
    const file = await readConfig(root);

    const { values, issues } = validateConfig(file?.values ?? {});

    stopOnUnaskedKeys(issues);

    context = createContext(root, options, { values, issues });

    await initFramework(context);

    await initRouting(context);

    await initFolders(context);

    await initCommands(context);

    const globalStyles = await initStyling(context);

    await initComponents(context, globalStyles);

    await initSkills(context);

    return await finishInit(context);
  } catch (error) {
    return stoppedResult(options, context?.changes.actions ?? [], error);
  }
}
