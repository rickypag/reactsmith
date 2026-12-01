import { vi } from 'vitest';
import { createProject } from './helpers.js';
import type { Select } from '../src/core/command.js';
import { validateConfig } from '../src/shared/config/validate/validate-config.js';
import { createContext } from '../src/commands/init/context/create-context.js';
import type { InitContext, InitOptions } from '../src/commands/init/types.js';

/** A project with a source folder and an App component in it. */
export const PROJECT: Record<string, string> = {
  'package.json': '{ "name": "app" }\n',
  'src/App.tsx': 'export default function App() { return null; }\n',
};

/** The context of a temporary project made of `tree`, whose config file sets `values`. */
export async function contextFor(values: Record<string, unknown> = {}, options: InitOptions = {}, tree = PROJECT): Promise<InitContext> {
  return createContext(await createProject(tree), options, validateConfig(values));
}

/** A prompt that answers `answer`, or takes the default, recording what it was asked. */
export function selecting(answer?: string) {
  const asked = vi.fn(async (_question: string, _choices: readonly string[], preselected?: string) => answer ?? preselected!);

  return { asked, select: asked as unknown as Select };
}

/** A text prompt that gives the answers in turn, then takes the default. */
export function typing(...answers: string[]) {
  return vi.fn(async (_question: string, defaultValue: string) => answers.shift() ?? defaultValue);
}

/** The files the step plans to move. */
export function moved({ changes }: InitContext): string[] {
  return changes.actions.filter((action) => action.type === 'move').map((action) => action.path);
}
