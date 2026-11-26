import fs from 'fs';
import os from 'os';
import path from 'path';
const DEFAULT_BASE_URL = 'https://nodal.sonnev.com';
export function getNodalConfigDir() {
    return path.join(os.homedir(), '.nodal');
}
export function getNodalCredentialsPath() {
    return path.join(getNodalConfigDir(), 'credentials.json');
}
export function loadStoredConfig() {
    const baseUrl = (process.env.NODAL_ENDPOINT || DEFAULT_BASE_URL).replace(/\/+$/, '');
    const envKey = process.env.NODAL_API_KEY;
    const credPath = getNodalCredentialsPath();
    let fileData = {};
    try {
        if (fs.existsSync(credPath)) {
            fileData = JSON.parse(fs.readFileSync(credPath, 'utf-8'));
        }
    }
    catch {
        // Ignore malformed local config
    }
    const endpoint = (fileData.endpoint || baseUrl).replace(/\/+$/, '');
    return {
        endpoint,
        mcpEndpoint: fileData.mcpEndpoint || `${endpoint}/api/mcp`,
        apiKey: envKey || fileData.apiKey,
        keyPrefix: fileData.keyPrefix,
        defaultAgent: fileData.defaultAgent || 'claude-code',
        updatedAt: fileData.updatedAt || new Date().toISOString(),
    };
}
export function saveStoredConfig(update) {
    const current = loadStoredConfig();
    const merged = {
        ...current,
        ...update,
        updatedAt: new Date().toISOString(),
    };
    const dir = getNodalConfigDir();
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    }
    const credPath = getNodalCredentialsPath();
    fs.writeFileSync(credPath, JSON.stringify(merged, null, 2), { mode: 0o600 });
    return merged;
}
//# sourceMappingURL=authConfig.js.map