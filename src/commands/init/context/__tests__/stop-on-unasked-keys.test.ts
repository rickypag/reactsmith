import { describe, expect, it } from 'vitest';
import { CONFIG_FILE } from '../../../../shared/config/defaults.js';
import { validateConfig } from '../../../../shared/config/validate/validate-config.js';
import { stopOnUnaskedKeys } from '../stop-on-unasked-keys.js';

/** Runs the check on the issues of a config file that sets `values`. */
function check(values: Record<string, unknown>) {
  return () => stopOnUnaskedKeys(validateConfig(values).issues);
}

describe('stopOnUnaskedKeys', () => {
  it('passes without wrong values', () => {
    expect(check({ framework: 'vite' })).not.toThrow();
  });

  it('leaves the keys init asks about to their questions', () => {
    expect(check({ framework: 'angular', router: 'x', srcDir: '../x', appFiles: 'x', unknownFolders: 'x' })).not.toThrow();
  });

  it('passes with a warning', () => {
    expect(check({ folders: { services: null } })).not.toThrow();
  });

  it('stops on any other wrong value, saying to fix the file', () => {
    expect(check({ viewSuffix: 'Big View' })).toThrow(
      expect.objectContaining({
        issues: [expect.objectContaining({ code: 'config-invalid', hint: `Fix it in ${CONFIG_FILE}, then run init again.` })],
      }),
    );
  });

  it('reports every one of them, keeping their hints, and not the asked ones', () => {
    expect(check({ framework: 'angular', nope: 1, componentTypes: 'x' })).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ message: 'Unknown key "nope".', hint: expect.stringMatching(/^Allowed keys: .* Fix it in /) }),
          expect.objectContaining({ message: expect.stringContaining('"componentTypes" must be an object') }),
        ],
      }),
    );
  });
});
