import { assertValidValues } from '../../../shared/config/validate/assert-valid-values.js';
import type { InitContext } from '../types.js';

/** The config again, with what the steps have decided so far, which is not written yet. */
export function rebuildConfig(context: InitContext): void {
  context.config = assertValidValues({ ...context.values, ...context.updates });
}
