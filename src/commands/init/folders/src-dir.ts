import { stat } from 'node:fs/promises';
import { normalizeSrcDir } from '../../../shared/config/apply-defaults/normalize.js';
import { validateSrcDir } from '../../../shared/config/validate/project/src-dir.js';
import { IssueError } from '../../../shared/issues.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { srcDirQuestion, srcDirStops } from './folders-messages.js';

const DEFAULT_SRC_DIR = 'src';

/** Whether an answer is a folder inside the project that exists. */
async function isSrcDir({ changes }: InitContext, answer: string): Promise<boolean> {
  if (validateSrcDir(answer).length) return false;

  const found = await stat(changes.resolve(normalizeSrcDir(answer))).catch(() => undefined);

  return found?.isDirectory() ?? false;
}

/** The answer, asked again until it is a source folder; without anyone to ask, the default if it is one. */
async function askSrcDir(context: InitContext, preselected: string | undefined): Promise<string> {
  const { ask, yes } = context.options;

  if (!ask || yes) {
    if (preselected !== undefined && (await isSrcDir(context, preselected))) return preselected;

    throw new IssueError(srcDirStops(context, preselected));
  }

  let rejected: string | undefined;

  for (;;) {
    const answer = await ask(srcDirQuestion(context, rejected), preselected ?? '');

    if (await isSrcDir(context, answer)) return answer;

    rejected = answer;
  }
}

/** The folder holding the code: the only one ReactSmith checks and changes. */
export async function decideSrcDir(context: InitContext): Promise<void> {
  const current = context.values.srcDir;
  const isCurrentWrong = context.issues.srcDir !== undefined;
  const preselected = isCurrentWrong ? undefined : (current ?? DEFAULT_SRC_DIR);

  const srcDir = normalizeSrcDir(await askSrcDir(context, preselected));

  // The default is written only over a value the file already has.
  if (current !== undefined || isCurrentWrong || srcDir !== DEFAULT_SRC_DIR) context.updates.srcDir = srcDir;

  rebuildConfig(context);
}
