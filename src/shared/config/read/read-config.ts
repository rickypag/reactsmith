import path from 'node:path';
import { readOptional } from '../../files.js';
import { IssueError } from '../../issues.js';
import { CONFIG_FILE } from '../defaults.js';
import type { ConfigFile } from './types.js';

function corrupted(code: string, message: string): IssueError {
  return new IssueError({ severity: 'error', code, path: CONFIG_FILE, message });
}

/** The object the content holds. Throws an IssueError when there is none: the file is corrupted. */
function parseValues(content: string): Record<string, unknown> {
  let values: unknown;

  try {
    // Strip a UTF-8 BOM, which some Windows editors add.
    values = JSON.parse(content.replace(/^\uFEFF/, ''));
  } catch (error) {
    throw corrupted('config-invalid-json', `${CONFIG_FILE} is not valid JSON: ${(error as Error).message}`);
  }

  if (typeof values !== 'object' || values === null || Array.isArray(values)) {
    throw corrupted('config-invalid', 'The config must be a JSON object.');
  }

  return values as Record<string, unknown>;
}

/**
 * Reads the project's config file, undefined when there is none. Throws an IssueError when the file is corrupted.
 * Values are not validated here. Meant to be called once per command, which passes the result on.
 */
export async function readConfig(root: string): Promise<ConfigFile | undefined> {
  const content = await readOptional(path.join(root, CONFIG_FILE));

  if (content === undefined) return undefined;

  return { content, values: parseValues(content) };
}
