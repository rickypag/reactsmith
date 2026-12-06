import { DEFAULT_STYLE_FILE, STYLE_PLACEMENTS } from '../../../shared/config/defaults.js';
import type { StylingConfig } from '../../../shared/config/types.js';
import { isStyleFilePattern } from '../../../shared/config/validate/styling/styling-choice.js';
import { IssueError } from '../../../shared/issues.js';
import { askChoice } from '../ask/ask-choice.js';
import { rebuildConfig } from '../context/rebuild-config.js';
import type { InitContext } from '../types.js';
import { detectPlacement, type PlacementDetection } from './detect-placement.js';
import { currentStylingChoice, STYLING_CHOICES } from './styling-choice.js';
import { checkStylingQuestion, placementQuestion, styleFileQuestion, stylingRequired } from './styling-messages.js';

/** The name of the style file, asked again until it is one; without anyone to ask, the default. */
async function askStyleFile({ options }: InitContext, preselected: string): Promise<string> {
  if (!options.ask || options.yes) return preselected;

  let rejected: string | undefined;

  for (;;) {
    const answer = await options.ask(styleFileQuestion(rejected), preselected);

    if (isStyleFilePattern(answer)) return answer;

    rejected = answer;
  }
}

/** Where styles are written, and for a style file per component, its name. */
async function decidePlacement(context: InitContext, detection: PlacementDetection): Promise<StylingConfig> {
  const current = context.values.styling ?? undefined;

  const placement = (await askChoice(context.options, {
    choices: STYLE_PLACEMENTS,
    current: current?.placement,
    detected: detection.placement,
    fallback: 'file',
    isCurrentWrong: false,
    question: placementQuestion,
  }))!;

  if (placement !== 'file') return { placement };

  return { placement, file: await askStyleFile(context, current?.file ?? detection.file ?? DEFAULT_STYLE_FILE) };
}

/** Whether check verifies styling, which is optional, and against which standard. */
export async function decideStyling(context: InitContext): Promise<void> {
  const { options, values, issues } = context;
  const isCurrentWrong = issues.styling !== undefined;

  const choice = await askChoice(options, {
    choices: STYLING_CHOICES,
    current: currentStylingChoice(values),
    detected: undefined,
    fallback: 'skip',
    isCurrentWrong,
    question: checkStylingQuestion,
  });

  // Only a wrong value with nobody to ask has no answer.
  if (!choice) throw new IssueError(stylingRequired());

  if (choice === 'check') context.updates.styling = await decidePlacement(context, await detectPlacement(context));
  // Not checking is the default: it is written only over a value the file has.
  else if (values.styling !== undefined || isCurrentWrong) context.updates.styling = null;

  rebuildConfig(context);
}
