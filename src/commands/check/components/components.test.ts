import { describe, expect, it } from 'vitest';
import { runRule, summary, testExamples } from '../../../../test/rules.js';
import { checkComponents } from './components.js';
import { codes, examples } from './examples.js';

const run = (tree: Record<string, string>, config?: Record<string, unknown>) => runRule(checkComponents, tree, { appFiles: 'app', ...config });
const card = 'src/app/components/UserCard';
const CARD = { [`${card}/UserCard.tsx`]: "export const UserCard: React.FC = () => null;", [`${card}/index.ts`]: "export { UserCard } from './UserCard';" };

describe('components: examples', () => {
  testExamples(checkComponents, examples, codes);
});

describe('components', () => {
  it('checks the components of features and of each type of shared components', async () => {
    const tree = { 'src/features/docs/components/Toc/Toc.tsx': "export const Toc: React.FC = () => null;", 'src/components/buttons/PrimaryButton/index.ts': "export { PrimaryButton } from './PrimaryButton';" };
    expect(summary(await run(tree))).toEqual([
      'error component-file-missing src/components/buttons/PrimaryButton',
      'error component-entry-missing src/features/docs/components/Toc',
    ]);
  });

  it('checks the components of the views of features and of the app', async () => {
    const tree = {
      'src/features/docs/views/SettingsView/components/Form/Form.tsx': "export const Form: React.FC = () => null;",
      'src/app/views/NotFoundView/components/Hero/Hero.tsx': "export const Hero: React.FC = () => null;",
    };

    expect(summary(await run(tree))).toEqual([
      'error component-entry-missing src/app/views/NotFoundView/components/Hero',
      'error component-entry-missing src/features/docs/views/SettingsView/components/Form',
    ]);
  });

  it('lets two views have a component with the same name', async () => {
    const form = (view: string) => ({
      [`src/features/docs/views/${view}/components/Form/Form.tsx`]: "export const Form: React.FC = () => null;",
      [`src/features/docs/views/${view}/components/Form/index.ts`]: "export { Form } from './Form';",
    });

    expect(await run({ ...form('SettingsView'), ...form('ProfileView') })).toEqual([]);
  });

  it('does not look inside a folder that is not PascalCase', async () => {
    expect(summary(await run({ 'src/app/components/user-card/hooks/': '' }))).toEqual(['error component-naming src/app/components/user-card']);
  });

  it('allows any content in tests/ and stories/', async () => {
    expect(await run({ ...CARD, [`${card}/tests/fixtures/user.json`]: '', [`${card}/stories/helpers/mock.ts`]: '' })).toEqual([]);
  });

  it('allows a style file only for a component file that exists', async () => {
    const tree = { ...CARD, [`${card}/UserCard.module.css`]: '', [`${card}/UserCardContent.module.css`]: '' };
    expect(summary(await run(tree))).toEqual([`error component-unexpected-file ${card}/UserCardContent.module.css`]);
  });

  it('follows the configured style format', async () => {
    const tree = { ...CARD, [`${card}/UserCard.styles.ts`]: '', [`${card}/UserCard.module.css`]: '' };
    const issues = await run(tree, { styles: 'tailwind' });
    expect(summary(issues)).toEqual([`error component-unexpected-file ${card}/UserCard.module.css`]);
    expect(issues[0]?.hint).toBe('Styles are tailwind ("styles" in reactsmith.config.json): each component file has its own, e.g. UserCard.styles.ts for UserCard.tsx.');
  });

  it('follows the style file of the styling standard', async () => {
    const styling = { placement: 'file', file: '{Name}.scss' };
    const tree = { ...CARD, [`${card}/UserCard.scss`]: '', [`${card}/UserCard.module.css`]: '' };
    const issues = await run(tree, { styling });
    expect(summary(issues)).toEqual([`error component-unexpected-file ${card}/UserCard.module.css`]);
    expect(issues[0]?.hint).toBe('Styles are in "{Name}.scss" ("styling" in reactsmith.config.json): each component file has its own, e.g. UserCard.scss for UserCard.tsx.');
  });

  it('has no style file when the styles are consts of the component file', async () => {
    const tree = { ...CARD, [`${card}/UserCard.module.css`]: '' };
    const issues = await run(tree, { styling: { placement: 'const' } });
    expect(summary(issues)).toEqual([`error component-unexpected-file ${card}/UserCard.module.css`]);
    expect(issues[0]?.hint).toContain('Styles are written as consts in the component file');
  });

  it('allows the style consts of a component file, and warns about its other constants, with a styling standard only', async () => {
    const text = "const styles = { root: 'a' };\nconst LIMIT = 3;\n\nexport const UserCard: React.FC = () => <div className={styles.root} />;\n";
    const tree = { ...CARD, [`${card}/UserCard.tsx`]: text };
    expect(summary(await run(tree, { styling: { placement: 'const' } }))).toEqual([`warning component-file-constant ${card}/UserCard.tsx`]);
    expect(summary(await run(tree, { styling: { placement: 'file', file: '{Name}.module.css' } }))).toEqual([`warning component-file-constant ${card}/UserCard.tsx`]);
    expect(summary(await run(tree))).toEqual([`error component-file-content ${card}/UserCard.tsx`]);
  });

  it('still refuses other code in a component file with a styling standard', async () => {
    const tree = { ...CARD, [`${card}/UserCard.tsx`]: 'export const UserCard: React.FC = () => null;\nfunction initials() {}\n' };
    expect(summary(await run(tree, { styling: { placement: 'const' } }))).toEqual([`error component-file-content ${card}/UserCard.tsx`]);
  });

  it('points stories to stories/', async () => {
    const issues = await run({ ...CARD, [`${card}/UserCard.stories.tsx`]: '' });
    expect(issues[0]?.hint).toBe(`Move it to ${card}/stories/UserCard.stories.tsx.`);
  });

  it('counts layouts in unique names, but not views', async () => {
    const tree = {
      'src/app/layouts/Shell/Shell.tsx': "import { Outlet } from 'react-router';\nexport const Shell: React.FC = () => <Outlet />;",
      'src/features/docs/components/Shell/Shell.tsx': "export const Shell: React.FC = () => null;",
      'src/features/docs/components/Shell/index.ts': "export { Shell } from './Shell';",
      'src/features/docs/views/OverviewView/OverviewView.tsx': "export const OverviewView: React.FC = () => null;",
      'src/features/blog/views/OverviewView/OverviewView.tsx': "export const OverviewView: React.FC = () => null;",
    };
    expect(summary(await run(tree))).toEqual(['error component-name-taken src/app/layouts/Shell']);
  });
});
