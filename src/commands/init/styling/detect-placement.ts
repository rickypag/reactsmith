import path from 'node:path';
import ts from 'typescript';
import { STYLE_NAME_PLACEHOLDER } from '../../../shared/config/defaults.js';
import type { StylePlacement } from '../../../shared/config/types.js';
import { listFiles, readOptional } from '../../../shared/files.js';
import type { InitContext } from '../types.js';

export interface PlacementDetection {
  /** Where most named styles are. Undefined without any, or on a tie. */
  placement?: StylePlacement;

  /** The most common name of the component style files in use. */
  file?: string;
}

/** The attributes that style an element, whatever the library. */
const STYLING_ATTRIBUTES = ['className', 'class', 'style', 'sx', 'css'];

const STYLESHEET = /\.(css|scss|sass|less)$/;

/** Where one styled attribute takes its named style from, with the style file's name when it is one. */
interface Use {
  placement: StylePlacement;
  file?: string;
}

/** The name of a component's own style file, when `specifier` imports one: "./Card.styles" → "{Name}.styles.ts". */
function ownStyleFile(specifier: string, component: string, siblings: ReadonlySet<string>): string | undefined {
  if (!specifier.startsWith(`./${component}.`)) return undefined;

  const imported = specifier.slice(2);
  const found = [imported, `${imported}.ts`, `${imported}.js`].find((name) => siblings.has(name) && name !== `${component}.tsx`);
  if (!found || !(STYLESHEET.test(found) || /\.(styles?|css)\.(ts|js)$/.test(found))) return undefined;

  return `${STYLE_NAME_PLACEHOLDER}${found.slice(component.length)}`;
}

/** The names a file imports from its own style file, and the style file it imports for its side effect. */
function styleImports(sourceFile: ts.SourceFile, component: string, siblings: ReadonlySet<string>) {
  const names = new Map<string, string>();
  let sideEffect: string | undefined;

  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;

    const file = ownStyleFile(statement.moduleSpecifier.text, component, siblings);
    if (!file) continue;

    const clause = statement.importClause;
    if (!clause) sideEffect = file;
    if (clause?.name) names.set(clause.name.text, file);

    const bindings = clause?.namedBindings;
    if (bindings && ts.isNamespaceImport(bindings)) names.set(bindings.name.text, file);
    if (bindings && ts.isNamedImports(bindings)) bindings.elements.forEach((element) => names.set(element.name.text, file));
  }

  return { names, sideEffect };
}

/** The consts declared at the top of a file. */
function topLevelConsts(sourceFile: ts.SourceFile): Set<string> {
  const declarations = sourceFile.statements.filter(ts.isVariableStatement).flatMap((statement) => [...statement.declarationList.declarations]);

  return new Set(declarations.filter((declaration) => ts.isIdentifier(declaration.name)).map((declaration) => declaration.name.getText(sourceFile)));
}

/** The variables a value reads: "cx(styles.root, active && styles.on)" → styles, active. Not the functions it calls. */
function referencedNames(node: ts.Node): string[] {
  if (ts.isIdentifier(node)) return [node.text];
  if (ts.isPropertyAccessExpression(node)) return referencedNames(node.expression);
  if (ts.isCallExpression(node)) return node.arguments.flatMap(referencedNames);
  if (ts.isPropertyAssignment(node)) return referencedNames(node.initializer);
  if (ts.isShorthandPropertyAssignment(node)) return [node.name.text];

  const names: string[] = [];
  ts.forEachChild(node, (child) => {
    names.push(...referencedNames(child));
  });

  return names;
}

/** The styled attributes of a component file, by where their values come from. */
function styleUses(fileName: string, text: string, siblings: ReadonlySet<string>): Use[] {
  const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const { names, sideEffect } = styleImports(sourceFile, path.basename(fileName, path.extname(fileName)), siblings);
  const consts = topLevelConsts(sourceFile);
  const uses: Use[] = [];

  const useOf = (initializer: ts.JsxAttributeValue): Use | undefined => {
    const value = ts.isJsxExpression(initializer) ? initializer.expression : initializer;
    if (!value) return undefined;

    const referenced = referencedNames(value);
    const imported = referenced.find((name) => names.has(name));
    if (imported) return { placement: 'file', file: names.get(imported) };
    if (referenced.some((name) => consts.has(name))) return { placement: 'const' };

    // Class names written as text, next to a stylesheet imported for its side effect, are that stylesheet's. Any other
    // style written in the element is allowed next to the standard, so it says nothing about it.
    return sideEffect && ts.isStringLiteralLike(value) ? { placement: 'file', file: sideEffect } : undefined;
  };

  const visit = (node: ts.Node): void => {
    if (ts.isJsxAttribute(node) && node.initializer && STYLING_ATTRIBUTES.includes(node.name.getText(sourceFile))) {
      const use = useOf(node.initializer);
      if (use) uses.push(use);
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);

  return uses;
}

/** The value counted most often; undefined when there is none, or two lead. */
function mostCommon<T>(values: T[]): T | undefined {
  const counts = new Map<T, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));

  const [first, second] = [...counts].sort((a, b) => b[1] - a[1]);

  return first && first[1] !== second?.[1] ? first[0] : undefined;
}

/** How the code in the source folder styles its elements today. */
export async function detectPlacement({ changes, config }: InitContext): Promise<PlacementDetection> {
  const files = await listFiles(changes.resolve(config.srcDir));
  const uses: Use[] = [];

  for (const file of files.filter((candidate) => /\.[jt]sx$/.test(candidate) && !/\.(test|spec|stories)\./.test(candidate))) {
    const siblings = new Set(files.filter((other) => path.dirname(other) === path.dirname(file)).map((other) => path.basename(other)));

    uses.push(...styleUses(file, (await readOptional(file)) ?? '', siblings));
  }

  return { placement: mostCommon(uses.map((use) => use.placement)), file: mostCommon(uses.flatMap((use) => use.file ?? [])) };
}
