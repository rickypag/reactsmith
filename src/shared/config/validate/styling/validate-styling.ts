import { STYLE_LIBRARIES } from '../../defaults.js';
import { validateEnum } from '../helpers/validate-enum.js';
import type { ConfigIssues } from '../types.js';
import { validateBreakpoints } from './breakpoints.js';
import { validateInlineStyleLimit } from './inline-style-limit.js';
import { validateStylingChoice } from './styling-choice.js';

/** Styling: how styles are written, how much may be inline, and the screen sizes. */
export function validateStyling(values: Record<string, unknown>): ConfigIssues {
  return {
    styles: validateEnum(values.styles, 'styles', STYLE_LIBRARIES),
    styling: validateStylingChoice(values.styling),
    inlineStyleLimit: validateInlineStyleLimit(values.inlineStyleLimit),
    breakpoints: validateBreakpoints(values.breakpoints),
  };
}
