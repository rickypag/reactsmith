import ts from 'typescript';

/** The attributes that style an element, whatever the library. */
export const STYLING_ATTRIBUTES = ['className', 'class', 'style', 'sx', 'css'];

/** The consts declared at the top of a file. */
export function topLevelConsts(sourceFile: ts.SourceFile): Set<string> {
  const declarations = sourceFile.statements.filter(ts.isVariableStatement).flatMap((statement) => [...statement.declarationList.declarations]);

  return new Set(declarations.filter((declaration) => ts.isIdentifier(declaration.name)).map((declaration) => declaration.name.getText(sourceFile)));
}

/** The variables a value reads: "cx(styles.root, active && styles.on)" → styles, active. Not the functions it calls. */
export function referencedNames(node: ts.Node): string[] {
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

/** The top-level consts of a file that a styling attribute reads: the file's styles, written as consts. */
export function styleConstNames(sourceFile: ts.SourceFile): Set<string> {
  const consts = topLevelConsts(sourceFile);
  const styles = new Set<string>();

  const visit = (node: ts.Node): void => {
    if (ts.isJsxAttribute(node) && node.initializer && STYLING_ATTRIBUTES.includes(node.name.getText(sourceFile))) {
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;

      for (const name of value ? referencedNames(value) : []) if (consts.has(name)) styles.add(name);
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);

  return styles;
}
