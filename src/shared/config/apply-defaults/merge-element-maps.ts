import { FRAMEWORK_LINKS, INTERACTIVE_COMPONENTS, LAYOUT_PRESETS, ROUTER_LINKS, TEXT_COMPONENTS } from '../defaults.js';
import type { UserConfig } from '../types.js';

type ElementMap = Readonly<Record<string, readonly string[]>>;

const unique = (map: ElementMap) => Object.fromEntries(Object.entries(map).map(([source, names]) => [source, [...new Set(names)]]));

/** What the config lists comes on top of the defaults: adding "kbd" to the text elements keeps "span". */
function extend(map: ElementMap | undefined, defaults: ElementMap): Record<string, readonly string[]> {
  if (!map) return defaults;

  const extended: Record<string, readonly string[]> = unique(map);

  for (const [source, names] of Object.entries(defaults)) extended[source] = [...new Set([...names, ...(extended[source] ?? [])])];

  return extended;
}

/** The links of the router and of the framework, which people click like any link. */
function linkComponents({ framework, router }: Partial<UserConfig>): ElementMap {
  const links = router ? ROUTER_LINKS[router.library] : undefined;
  const routerLinks: ElementMap = router && links ? { [router.library]: links } : {};
  const frameworkLinks = framework ? (FRAMEWORK_LINKS[framework] ?? {}) : {};

  return { ...routerLinks, ...frameworkLinks };
}

/** The three element maps. The layout components replace the default, as a preset does; the others extend theirs. */
export function mergeElementMaps(values: Partial<UserConfig>) {
  const { layoutComponents, textComponents, interactiveComponents } = values;

  return {
    layoutComponents: layoutComponents ? unique(layoutComponents) : LAYOUT_PRESETS.html,
    textComponents: extend(textComponents, TEXT_COMPONENTS),
    interactiveComponents: extend(interactiveComponents, { ...INTERACTIVE_COMPONENTS, ...linkComponents(values) }),
  };
}
