import { hasSkill, planSkillInstall, SKILL_DIR } from '../../../shared/skills/install.js';
import type { InitContext } from '../types.js';

/** Whether to add the skill for Claude Code: always kept up to date once there, else asked, else added. */
async function decideSkill({ changes, options }: InitContext): Promise<boolean> {
  if (options.noSkills) return false;
  if (await hasSkill(changes)) return true;
  if (options.yes || !options.confirm) return true;

  return options.confirm(`Add the ReactSmith skill for Claude Code to ${SKILL_DIR}, with a pointer to it in CLAUDE.md?`);
}

/** The commands: the skill that teaches Claude Code to use them. */
export async function initCommands(context: InitContext): Promise<void> {
  if (await decideSkill(context)) await planSkillInstall(context.changes);
}
