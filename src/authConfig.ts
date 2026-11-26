import fs from 'fs';
import os from 'os';
import path from 'path';

export interface NodalStoredConfig {
  endpoint: string;
  mcpEndpoint: string;
  apiKey?: string;
  keyPrefix?: string;
  defaultAgent?: string;
  updatedAt: string;
}

const DEFAULT_BASE_URL = 'https://nodal.sonnev.com';

export function getNodalConfigDir(): string {
  return path.join(os.homedir(), '.nodal');
}

export function getNodalCredentialsPath(): string {
  return path.join(getNodalConfigDir(), 'credentials.json');
}

export function loadStoredConfig(): NodalStoredConfig {
  const baseUrl = (process.env.NODAL_ENDPOINT || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const envKey = process.env.NODAL_API_KEY;
  const credPath = getNodalCredentialsPath();

  let fileData: Partial<NodalStoredConfig> = {};
  try {
    if (fs.existsSync(credPath)) {
      fileData = JSON.parse(fs.readFileSync(credPath, 'utf-8'));
    }
  } catch {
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

export function saveStoredConfig(update: Partial<NodalStoredConfig>): NodalStoredConfig {
  const current = loadStoredConfig();
  const merged: NodalStoredConfig = {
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
