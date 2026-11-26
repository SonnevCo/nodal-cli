import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { NodalClient } from './client.js';

export type InstallTargetAgent =
  | 'claude-code'
  | 'cursor'
  | 'windsurf'
  | 'cline'
  | 'vscode'
  | 'antigravity'
  | 'codex'
  | 'gemini-cli'
  | 'universal';

export interface SkillInstallResult {
  slug: string;
  agent: InstallTargetAgent;
  targetPath: string;
  sha256: string;
  bytesWritten: number;
}

export function resolveSkillTargetDir(
  slug: string,
  agent: InstallTargetAgent,
  globalInstall = false,
  cwd: string = process.cwd()
): string {
  const home = os.homedir();
  const base = globalInstall ? home : cwd;

  switch (agent) {
    case 'claude-code':
      return path.join(base, '.claude', 'skills', slug, 'SKILL.md');
    case 'cursor':
      return path.join(base, '.cursor', 'skills', slug, 'SKILL.md');
    case 'windsurf':
      return path.join(base, '.windsurf', 'skills', slug, 'SKILL.md');
    case 'cline':
      return path.join(cwd, '.clinerules', `${slug}.md`);
    case 'vscode':
      return path.join(cwd, '.github', 'skills', slug, 'SKILL.md');
    case 'antigravity':
      return globalInstall
        ? path.join(home, '.gemini', 'antigravity', 'skills', slug, 'SKILL.md')
        : path.join(cwd, '.agents', 'skills', slug, 'SKILL.md');
    case 'codex':
    case 'gemini-cli':
    case 'universal':
    default:
      return path.join(base, '.agents', 'skills', slug, 'SKILL.md');
  }
}

export function normalizeAgentName(input?: string): InstallTargetAgent {
  const raw = (input || 'universal').toLowerCase().trim();
  if (raw === 'claude' || raw === 'claude-code' || raw === 'claude_code') return 'claude-code';
  if (raw === 'cursor') return 'cursor';
  if (raw === 'windsurf') return 'windsurf';
  if (raw === 'cline' || raw === 'roo') return 'cline';
  if (raw === 'vscode' || raw === 'vs-code' || raw === 'copilot') return 'vscode';
  if (raw === 'antigravity') return 'antigravity';
  if (raw === 'codex') return 'codex';
  if (raw === 'gemini' || raw === 'gemini-cli' || raw === 'gemini_cli') return 'gemini-cli';
  return 'universal';
}

export async function installNodalSkill(
  slug: string,
  options?: {
    agent?: string;
    global?: boolean;
    cwd?: string;
    client?: NodalClient;
  }
): Promise<SkillInstallResult> {
  const client = options?.client || new NodalClient();
  const agent = normalizeAgentName(options?.agent);
  const cleanSlug = slug.toLowerCase().trim();

  const { markdown } = await client.fetchSkillMarkdown(cleanSlug);
  const sha256 = crypto.createHash('sha256').update(markdown).digest('hex');

  const targetPath = resolveSkillTargetDir(
    cleanSlug,
    agent,
    Boolean(options?.global),
    options?.cwd || process.cwd()
  );

  const parentDir = path.dirname(targetPath);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }

  fs.writeFileSync(targetPath, markdown, 'utf-8');

  return {
    slug: cleanSlug,
    agent,
    targetPath,
    sha256,
    bytesWritten: Buffer.byteLength(markdown, 'utf-8'),
  };
}
