import type { Issue } from '../../../issues.js';
import { resolveFilePath } from '../../apply-defaults/normalize.js';
import { DEFAULT_FEATURE_PUBLIC_API, DEFAULT_FEATURE_ROUTES, DEFAULT_IMPORT_RULES } from '../../defaults.js';
import type { UserConfig } from '../../types.js';
import { configError } from '../helpers/config-error.js';

/** A feature's public API and routes are two files. */
export function validateFeatureFiles(written: Record<string, unknown>, { featurePublicApi, featureRoutes }: Partial<UserConfig>): Issue[] {
  // A wrong value is already reported: its default must not be compared in its place.
  const wrong = (written.featurePublicApi !== undefined && featurePublicApi === undefined) || (written.featureRoutes !== undefined && featureRoutes === undefined);

  if (wrong) return [];

  const publicApi = resolveFilePath(featurePublicApi, DEFAULT_FEATURE_PUBLIC_API);
  const routes = resolveFilePath(featureRoutes, DEFAULT_FEATURE_ROUTES);

  if (!publicApi || !routes || publicApi.toLowerCase() !== routes.toLowerCase()) return [];

  return [configError(`"featurePublicApi" and "featureRoutes" cannot be the same file ("${routes}").`)];
}

/** Importing only through the public API needs one. */
export function validatePublicApiRule(written: Record<string, unknown>, { imports }: Partial<UserConfig>): Issue[] {
  const publicApiOnly = imports?.featurePublicApiOnly ?? DEFAULT_IMPORT_RULES.featurePublicApiOnly;

  if (!publicApiOnly || written.featurePublicApi !== null) return [];

  return [
    configError(
      '"imports.featurePublicApiOnly" needs a public API file, but "featurePublicApi" is null.',
      'Set "featurePublicApi" (e.g. "index.ts") or set "imports.featurePublicApiOnly" to false.',
    ),
  ];
}
