import { NodalClient } from './client.js';
export type InstallTargetAgent = 'claude-code' | 'cursor' | 'windsurf' | 'cline' | 'vscode' | 'antigravity' | 'codex' | 'gemini-cli' | 'universal';
export interface SkillInstallResult {
    slug: string;
    agent: InstallTargetAgent;
    targetPath: string;
    sha256: string;
    bytesWritten: number;
}
export declare function resolveSkillTargetDir(slug: string, agent: InstallTargetAgent, globalInstall?: boolean, cwd?: string): string;
export declare function normalizeAgentName(input?: string): InstallTargetAgent;
export declare function installNodalSkill(slug: string, options?: {
    agent?: string;
    global?: boolean;
    cwd?: string;
    client?: NodalClient;
}): Promise<SkillInstallResult>;
//# sourceMappingURL=skillsInstaller.d.ts.map