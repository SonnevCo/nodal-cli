import { loadStoredConfig } from './authConfig.js';
export class NodalClient {
    endpoint;
    mcpEndpoint;
    apiKey;
    constructor(options = {}) {
        const stored = loadStoredConfig();
        this.endpoint = (options.endpoint || stored.endpoint || 'https://nodal.sonnev.com').replace(/\/+$/, '');
        this.mcpEndpoint = `${this.endpoint}/api/mcp`;
        this.apiKey = options.apiKey || stored.apiKey;
    }
    buildHeaders(extra = {}) {
        const headers = {
            'Content-Type': 'application/json',
            'User-Agent': '@sonnevhq/nodal/0.2.0',
            ...extra,
        };
        if (this.apiKey) {
            headers['Authorization'] = `Bearer ${this.apiKey}`;
        }
        return headers;
    }
    async searchCapabilities(query, filters) {
        const url = new URL(`${this.endpoint}/api/v1/capabilities`);
        if (query)
            url.searchParams.set('q', query);
        if (filters?.type)
            url.searchParams.set('type', filters.type);
        if (filters?.category)
            url.searchParams.set('category', filters.category);
        if (filters?.provider)
            url.searchParams.set('provider', filters.provider);
        const res = await fetch(url.toString(), {
            method: 'GET',
            headers: this.buildHeaders(),
        });
        if (!res.ok) {
            throw new Error(`Nodal search failed (${res.status}): ${await res.text()}`);
        }
        const json = (await res.json());
        return json.data || [];
    }
    async inspectCapability(slug) {
        const res = await fetch(`${this.endpoint}/api/v1/capabilities/${encodeURIComponent(slug)}`, {
            method: 'GET',
            headers: this.buildHeaders(),
        });
        if (!res.ok) {
            throw new Error(`Capability '${slug}' not found (${res.status})`);
        }
        const json = (await res.json());
        return json.data;
    }
    async resolveTask(task) {
        const res = await fetch(`${this.endpoint}/api/v1/resolve`, {
            method: 'POST',
            headers: this.buildHeaders(),
            body: JSON.stringify({ task }),
        });
        if (!res.ok) {
            throw new Error(`Task resolution failed (${res.status}): ${await res.text()}`);
        }
        const json = (await res.json());
        return json.data;
    }
    async runTask(task, options) {
        const res = await fetch(`${this.endpoint}/api/v1/runs`, {
            method: 'POST',
            headers: this.buildHeaders(),
            body: JSON.stringify({
                task,
                autoExecute: options?.autoExecute !== false,
                requesterType: options?.requesterType || 'cli',
                requesterId: options?.requesterId,
            }),
        });
        if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            throw new Error(errBody.error || `Run execution failed (${res.status})`);
        }
        const json = (await res.json());
        return json.data;
    }
    async getRun(runId) {
        const res = await fetch(`${this.endpoint}/api/v1/runs/${encodeURIComponent(runId)}`, {
            method: 'GET',
            headers: this.buildHeaders(),
        });
        if (!res.ok) {
            throw new Error(`Run '${runId}' not found (${res.status})`);
        }
        const json = (await res.json());
        return json.data;
    }
    async submitApproval(runId, payload) {
        const res = await fetch(`${this.endpoint}/api/v1/runs/${encodeURIComponent(runId)}/approval`, {
            method: 'POST',
            headers: this.buildHeaders(),
            body: JSON.stringify({
                ...payload,
                isAgent: false,
            }),
        });
        if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            throw new Error(errBody.error || `Approval submission failed (${res.status})`);
        }
        const json = (await res.json());
        return json.data;
    }
    async registerApiKey(name, scopes = ['READ', 'INSTALL', 'CONNECT', 'EXECUTE']) {
        const res = await fetch(`${this.endpoint}/api/auth/register`, {
            method: 'POST',
            headers: this.buildHeaders(),
            body: JSON.stringify({
                name,
                requested_scopes: scopes,
            }),
        });
        if (!res.ok) {
            throw new Error(`API key registration failed (${res.status}): ${await res.text()}`);
        }
        return (await res.json());
    }
    async listConnections() {
        const res = await fetch(`${this.endpoint}/api/v1/connections`, {
            method: 'GET',
            headers: this.buildHeaders(),
        });
        if (!res.ok) {
            throw new Error(`Failed to fetch connections (${res.status})`);
        }
        return (await res.json());
    }
    async fetchSkillsManifest(query, all = false) {
        const url = new URL(`${this.endpoint}/.well-known/agent-skills/index.json`);
        if (query)
            url.searchParams.set('q', query);
        if (all)
            url.searchParams.set('all', '1');
        const res = await fetch(url.toString(), {
            method: 'GET',
            headers: this.buildHeaders({ Accept: 'application/json' }),
        });
        if (!res.ok) {
            throw new Error(`Failed to fetch skills manifest (${res.status})`);
        }
        return (await res.json());
    }
    async fetchSkillMarkdown(slug) {
        const clean = slug.toLowerCase().trim();
        const url = clean === 'nodal' || clean === 'nodal-universal-capability-layer'
            ? `${this.endpoint}/SKILL.md`
            : `${this.endpoint}/.well-known/agent-skills/${encodeURIComponent(clean)}/SKILL.md`;
        const res = await fetch(url, {
            method: 'GET',
            headers: this.buildHeaders({ Accept: 'text/markdown' }),
        });
        if (!res.ok) {
            throw new Error(`Skill '${slug}' not found at ${url} (${res.status})`);
        }
        const markdown = await res.text();
        const digestHeader = res.headers.get('x-nodal-digest-sha256');
        return { markdown, digestHeader };
    }
    async callMcpTool(name, args = {}) {
        const res = await fetch(this.mcpEndpoint, {
            method: 'POST',
            headers: this.buildHeaders(),
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: Date.now(),
                method: 'tools/call',
                params: { name, arguments: args },
            }),
        });
        if (!res.ok) {
            throw new Error(`MCP call failed (${res.status})`);
        }
        return await res.json();
    }
}
//# sourceMappingURL=client.js.map