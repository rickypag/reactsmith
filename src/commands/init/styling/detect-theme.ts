import ts from 'typescript';
import { listFiles, readOptional, toRelative } from '../../../shared/files.js';
import type { InitContext } from '../types.js';

/** The functions that make a theme, whatever the library: Material UI, Chakra and the like. */
const THEME_FUNCTIONS = ['createTheme', 'extendTheme', 'experimental_extendTheme', 'createSystem'];

/** The names that say an exported object is the app's theme. */
const THEME_NAMES = ['theme', 'palette', 'colors', 'tokens'];

const SCRIPT = /\.(ts|tsx|js|jsx|mts|mjs)$/;
const IGNORED = /\.(d\.ts|test\.[jt]sx?|spec\.[jt]sx?|stories\.[jt]sx?)$/;

/** What a theme export is called in the config: the file and the name, "src/theme.ts#theme". Default exports are "default". */
export function themeReference(fileRel: string, name: string): string {
  return `${fileRel}#${name}`;
}

/** The value without its wrappers: "({ a: 1 } as const)" → { a: 1 }. */
function unwrapped(node: ts.Expression): ts.Expression {
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) return unwrapped(node.expression);

  return node;
}

function calleeName(call: ts.CallExpression): string {
  const callee = call.expression;

  return ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : '';
}

/** Whether a value is made by a theme function, also inside another call: responsiveFontSizes(createTheme({…})). */
function isMadeByThemeFunction(node: ts.Expression): boolean {
  const value = unwrapped(node);

  if (!ts.isCallExpression(value)) return false;

  return THEME_FUNCTIONS.includes(calleeName(value)) || value.arguments.some(isMadeByThemeFunction);
}

const isExported = (statement: ts.Statement) => ts.canHaveModifiers(statement) && !!ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword);

/** The exports of a file that look like a theme: [made by a theme function, named like a theme]. */
function themeExports(fileRel: string, text: string): { made: string[]; named: string[] } {
  const sourceFile = ts.createSourceFile(fileRel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = { made: [] as string[], named: [] as string[] };

  for (const statement of sourceFile.statements) {
    if (ts.isExportAssignment(statement) && !statement.isExportEquals && isMadeByThemeFunction(statement.expression)) found.made.push(themeReference(fileRel, 'default'));

    if (!ts.isVariableStatement(statement) || !isExported(statement)) continue;

    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || !declaration.initializer) continue;

      const reference = themeReference(fileRel, declaration.name.text);

      if (isMadeByThemeFunction(declaration.initializer)) found.made.push(reference);
      else if (THEME_NAMES.includes(declaration.name.text.toLowerCase()) && ts.isObjectLiteralExpression(unwrapped(declaration.initializer))) found.named.push(reference);
    }
  }

  return found;
}

/** The theme exports of the source folder: the ones a theme function makes first, then the ones named like a theme. */
export async function detectThemeExports({ changes, config }: InitContext): Promise<string[]> {
  const files = (await listFiles(changes.resolve(config.srcDir))).map((file) => toRelative(changes.root, file));
  const made: string[] = [];
  const named: string[] = [];

  for (const fileRel of files.filter((file) => SCRIPT.test(file) && !IGNORED.test(file))) {
    const text = (await readOptional(changes.resolve(fileRel))) ?? '';

    if (!/createTheme|extendTheme|createSystem|\b(theme|palette|colors|tokens)\b/i.test(text)) continue;

    const found = themeExports(fileRel, text);

    made.push(...found.made);
    named.push(...found.named);
  }

  return [...made, ...named];
}
