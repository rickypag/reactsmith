import stylistic from '@stylistic/eslint-plugin';
import parser from '@typescript-eslint/parser';
import { defineConfig, globalIgnores } from 'eslint/config';

/** Only the blank lines for now: where one step of the code ends and the next begins. */
export default defineConfig([
  // Not the package's code: build output, the example apps, parked work, and the templates of generated files.
  globalIgnores(['dist/', 'apps/', 'parked/', 'vercel-example/', 'templates/']),
  {
    files: ['**/*.{js,mjs,ts}'],
    languageOptions: { parser },
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: '*', next: 'multiline-block-like' },
        { blankLine: 'always', prev: 'multiline-block-like', next: '*' },
      ],
    },
  },
]);
