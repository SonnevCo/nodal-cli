import fs from 'fs';
import os from 'os';
import path from 'path';
import { loadStoredConfig } from './authConfig.js';
function getClaudeDesktopConfigPath() {
    const home = os.homedir();
    if (process.platform === 'win32') {
        const appData = process.env.APPDATA || path.join(home, 'AppData', 'Roaming');
        return path.join(appData, 'Claude', 'claude_desktop_config.json');
    }
    if (process.platform === 'darwin') {
        return path.join(home, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json');
    }
    return path.join(home, '.config', 'Claude', 'claude_desktop_config.json');
}
function mergeMcpJsonFile(filePath, serverEntry, rootKey = 'mcpServers', dryRun = false) {
    let existing = {};
    if (fs.existsSync(filePath)) {
        try {
            existing = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        }
        catch {
            existing = {};
        }
    }
    if (!existing[rootKey] || typeof existing[rootKey] !== 'object') {
        existing[rootKey] = {};
    }
    existing[rootKey]['nodal'] = serverEntry;
    if (!dryRun) {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(filePath, JSON.stringify(existing, null, 2) + '\n', 'utf-8');
    }
    return true;
}
export function initNodalEnvironment(options) {
    const cwd = options?.cwd || process.cwd();
    const stored = loadStoredConfig();
    const apiKey = options?.apiKey || stored.apiKey;
    const mcpUrl = stored.mcpEndpoint || 'https://nodal.sonnev.com/api/mcp';
    const dryRun = Boolean(options?.dryRun);
    // 1. Write project-level nodal.config.json
    const projectConfigPath = path.join(cwd, 'nodal.config.json');
    const nodalProjectConfig = {
        version: '2.2.0',
        package: '@sonnevhq/nodal',
        endpoint: stored.endpoint,
        mcpEndpoint: mcpUrl,
        skillsManifest: `${stored.endpoint}/.well-known/agent-skills/index.json`,
        transport: 'streamable-http',
    };
    if (!dryRun) {
        fs.writeFileSync(projectConfigPath, JSON.stringify(nodalProjectConfig, null, 2) + '\n', 'utf-8');
    }
    const httpServerEntry = {
        url: mcpUrl,
        ...(apiKey ? { headers: { Authorization: `Bearer ${apiKey}` } } : {}),
    };
    const stdioServerEntry = {
        command: 'npx',
        args: ['-y', '@sonnevhq/nodal', 'mcp'],
        ...(apiKey ? { env: { NODAL_API_KEY: apiKey } } : {}),
    };
    const home = os.homedir();
    const candidates = [
        {
            client: 'Cursor (Workspace)',
            configPath: path.join(cwd, '.cursor', 'mcp.json'),
            detectDir: path.join(cwd, '.cursor'),
            entry: httpServerEntry,
            rootKey: 'mcpServers',
            alwaysConfigureInWorkspace: true,
        },
        {
            client: 'Claude Code (Workspace)',
            configPath: path.join(cwd, '.mcp.json'),
            detectDir: path.join(cwd, '.claude'),
            entry: httpServerEntry,
            rootKey: 'mcpServers',
            alwaysConfigureInWorkspace: true,
        },
        {
            client: 'VS Code (Workspace)',
            configPath: path.join(cwd, '.vscode', 'mcp.json'),
            detectDir: path.join(cwd, '.vscode'),
            entry: { type: 'http', ...httpServerEntry },
            rootKey: 'servers',
        },
        {
            client: 'Claude Desktop',
            configPath: getClaudeDesktopConfigPath(),
            detectDir: path.dirname(getClaudeDesktopConfigPath()),
            entry: stdioServerEntry,
            rootKey: 'mcpServers',
        },
        {
            client: 'Windsurf',
            configPath: path.join(home, '.codeium', 'windsurf', 'mcp_config.json'),
            detectDir: path.join(home, '.codeium', 'windsurf'),
            entry: httpServerEntry,
            rootKey: 'mcpServers',
        },
    ];
    const configuredClients = [];
    for (const c of candidates) {
        const detected = fs.existsSync(c.configPath) || fs.existsSync(c.detectDir);
        if (detected || c.alwaysConfigureInWorkspace) {
            const written = mergeMcpJsonFile(c.configPath, c.entry, c.rootKey, dryRun);
            configuredClients.push({
                client: c.client,
                configPath: c.configPath,
                detected,
                written,
            });
        }
        else {
            configuredClients.push({
                client: c.client,
                configPath: c.configPath,
                detected: false,
                written: false,
            });
        }
    }
    return {
        projectConfigPath,
        configuredClients,
    };
}
//# sourceMappingURL=initConfig.js.map