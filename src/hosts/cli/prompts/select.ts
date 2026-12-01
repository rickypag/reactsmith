import { createInterface } from 'node:readline/promises';
import { parseChoice } from './parse-choice.js';

/** Where a prompt reads and writes. It writes on stderr, so --json output on stdout stays clean. */
export interface PromptStreams {
  input: NodeJS.ReadableStream;
  output: NodeJS.WritableStream;
}

const TERMINAL: PromptStreams = { input: process.stdin, output: process.stderr };

/**
 * Asks to choose one of a list, until the answer is one of them. Pressing enter takes the preselected choice;
 * without one, a choice must be typed.
 */
export async function select<T extends string>(question: string, choices: readonly T[], preselected?: T, streams = TERMINAL): Promise<T> {
  const rl = createInterface(streams);
  const list = choices.map((choice, index) => `  ${index + 1}) ${choice}${choice === preselected ? ' (default)' : ''}`);
  const range = `1-${choices.length}`;
  const prompt = preselected ? `Choose ${range}, or press enter for ${preselected}: ` : `Choose ${range}: `;

  try {
    streams.output.write(`${question}\n${list.join('\n')}\n`);

    for (;;) {
      const choice = parseChoice(await rl.question(prompt), choices, preselected);

      if (choice !== undefined) return choice;
    }
  } finally {
    rl.close();
  }
}
