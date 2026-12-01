import { resolveTree } from '../../tree/resolve.js';
import {
  DEFAULT_APP_FOLDERS,
  DEFAULT_APP_ROUTER,
  DEFAULT_BREAKPOINTS,
  DEFAULT_COMPONENT_TYPES,
  DEFAULT_FEATURE_FOLDERS,
  DEFAULT_FEATURE_PUBLIC_API,
  DEFAULT_FEATURE_ROUTES,
  DEFAULT_IMPORT_RULES,
  DEFAULT_INLINE_STYLE_LIMIT,
  DEFAULT_STYLES,
  DEFAULT_VIEW_SUFFIX,
} from '../defaults.js';
import type { ResolvedConfig, UserConfig } from '../types.js';
import { mergeElementMaps } from './merge-element-maps.js';
import { defaultFolders, mergeFolders } from './merge-folders.js';
import { normalizeSrcDir, resolveAlias, resolveFilePath } from './normalize.js';

/** The breakpoints as the config gives them, in their order, replacing the default. */
function breakpointsOf(values: Partial<UserConfig>): Record<string, string> {
  return Object.fromEntries(Object.entries(values.breakpoints ?? DEFAULT_BREAKPOINTS).map(([name, query]) => [name, query.trim()]));
}

/** The values the project uses: with Next.js, which routes by itself, a router in the file is ignored. */
function usedValues(values: Partial<UserConfig>): Partial<UserConfig> {
  return values.framework === 'next' ? { ...values, router: undefined } : values;
}

/** The keys that are left out of the config when not set or disabled. */
function optionalKeys(values: Partial<UserConfig>) {
  const optional = {
    framework: values.framework,
    appFiles: values.appFiles,
    router: values.router ?? undefined,
    icons: values.icons,
    i18n: values.i18n,
    alias: resolveAlias(values.alias),
    appRouter: resolveFilePath(values.appRouter, DEFAULT_APP_ROUTER),
    featurePublicApi: resolveFilePath(values.featurePublicApi, DEFAULT_FEATURE_PUBLIC_API),
    featureRoutes: resolveFilePath(values.featureRoutes, DEFAULT_FEATURE_ROUTES),
  };

  return Object.fromEntries(Object.entries(optional).filter(([, value]) => value)) as Partial<typeof optional>;
}

/** The complete config that values give: the defaults for every key they don't set. The values must be valid. */
export function applyDefaults(written: Partial<UserConfig>): ResolvedConfig {
  const values = usedValues(written);

  const config: Omit<ResolvedConfig, 'tree'> = {
    srcDir: normalizeSrcDir(values.srcDir),
    folders: mergeFolders(values.folders, defaultFolders(values.framework)),
    featureFolders: mergeFolders(values.featureFolders, DEFAULT_FEATURE_FOLDERS),
    appFolders: mergeFolders(values.appFolders, DEFAULT_APP_FOLDERS),
    featureNaming: values.featureNaming ?? 'kebab-case',
    unknownFolders: values.unknownFolders ?? 'error',
    imports: { ...DEFAULT_IMPORT_RULES, ...values.imports },
    viewSuffix: values.viewSuffix ?? DEFAULT_VIEW_SUFFIX,
    commands: values.commands ?? false,
    styles: values.styles ?? DEFAULT_STYLES,
    inlineStyleLimit: values.inlineStyleLimit ?? DEFAULT_INLINE_STYLE_LIMIT,
    componentTypes: values.componentTypes ?? DEFAULT_COMPONENT_TYPES,
    breakpoints: breakpointsOf(values),
    ...mergeElementMaps(values),
    ...optionalKeys(values),
  };

  return { ...config, tree: resolveTree(config) };
}
