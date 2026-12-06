import type { ResolvedConfig } from '../../../shared/config/types.js';
import type { Issue } from '../../../shared/issues.js';
import { listUnits } from '../../../shared/tree/list-units.js';
import { componentStyleIssues } from './component-style-issues.js';
import { inlineStyleIssues } from '../../../shared/structure/inline-styles.js';
import { unitFiles } from '../units/unit-files.js';
import { breakpointIssues } from './breakpoint-issues.js';

/**
 * Styles: how every component, view and layout file is styled. Inline styles stay within the configured limit and
 * are literal; a component of the project is styled with a class from its parent's style file, only when it is
 * styleable; a styleable component merges the class into its root; and the screen sizes are the breakpoints of the
 * config. Not this rule's: which style files a unit folder
 * may hold (the unit rules) and styles nothing uses (unused).
 */
export async function checkStyles(root: string, config: ResolvedConfig): Promise<Issue[]> {
  const issues: Issue[] = [];
  for (const unit of await listUnits(root, config)) {
    for (const { component, fileRel, text } of await unitFiles(root, unit)) {
      issues.push(
        ...inlineStyleIssues(config, fileRel, text),
        ...(await componentStyleIssues(root, config, fileRel, text, unit.kind === 'component' ? component : undefined)),
      );
    }
  }
  issues.push(...(await breakpointIssues(root, config)));
  return issues;
}
