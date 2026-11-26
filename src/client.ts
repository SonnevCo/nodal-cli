import { loadStoredConfig } from './authConfig.js';

export interface NodalClientOptions {
  endpoint?: string;
  apiKey?: string;
}

export interface NodalCapabilitySummary {
  id: string;
  slug: string;
  name: string;
  description: string;
  type: string;
  provider: string;
  category: string;
  tags: string[];
  source: {
    repository?: string;
    repositoryUrl?: string;
    sourcePath?: string;
    gitCommit?: string;
    contentDigestSha256?: string;
  };
  technical: {
    executionMethod: string;
    requiredScopes: string[];
    compatibleAgents: string[];
    installInstructions?: Record<string, string>;
  };
  trust: {
    license?: string;
    verificationState: string;
  };
  resolvedDependencies?: NodalCapabilitySummary[];
}

export interface NodalExecutionStep {
  stepId: string;
  capabilitySlug: string;
  action: string;
  parameters: Record<string, unknown>;
  dependsOn: string[];
  requiredScope: string;
  requiresApproval: boolean;
  status: string;
  output?: unknown;
  error?: string;
}

export interface NodalExecutionPlan {
  planId: string;
  task: string;
  summary: string;
  steps: NodalExecutionStep[];
  missingCredentials: string[];
  requiredScopes: string[];
}

export interface NodalExecutionRun {
  id: string;
  task: string;
  plan: NodalExecutionPlan;
  status: 'pending' | 'running' | 'awaiting_approval' | 'completed' | 'failed' | 'cancelled';
  requesterType: string;
  totalSteps: number;
  completedSteps: number;
  createdAt: string;
  updatedAt: string;
}

export interface NodalSkillManifestEntry {
  name: string;
  slug?: string;
  title?: string;
  type: string;
  category?: string;
  description: string;
  url: string;
  digest: string;
  license?: string;
}

export interface NodalSkillsManifest {
  $schema: string;
  version: string;
  service: {
    name: string;
    url: string;
    mcpEndpoint?: string;
    cliPackage?: string;
    totalIndexedCapabilities?: number;
    description: string;
  };
  skills: NodalSkillManifestEntry[];
}

export class NodalClient {
  public readonly endpoint: string;
  public readonly mcpEndpoint: string;
  private readonly apiKey?: string;

  constructor(options: NodalClientOptions = {}) {
    const stored = loadStoredConfig();
    this.endpoint = (options.endpoint || stored.endpoint || 'https://nodal.sonnev.com').replace(/\/+$/, '');
    this.mcpEndpoint = `${this.endpoint}/api/mcp`;
    this.apiKey = options.apiKey || stored.apiKey;
  }

  private buildHeaders(extra: Record<string, string> = {}): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': '@sonnevhq/nodal/0.2.0',
      ...extra,
    };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  async searchCapabilities(
    query?: string,
    filters?: { type?: string; category?: string; provider?: string }
  ): Promise<NodalCapabilitySummary[]> {
    const url = new URL(`${this.endpoint}/api/v1/capabilities`);
    if (query) url.searchParams.set('q', query);
    if (filters?.type) url.searchParams.set('type', filters.type);
    if (filters?.category) url.searchParams.set('category', filters.category);
    if (filters?.provider) url.searchParams.set('provider', filters.provider);

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: this.buildHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Nodal search failed (${res.status}): ${await res.text()}`);
    }
    const json = (await res.json()) as { data: NodalCapabilitySummary[] };
    return json.data || [];
  }

  async inspectCapability(slug: string): Promise<NodalCapabilitySummary> {
    const res = await fetch(`${this.endpoint}/api/v1/capabilities/${encodeURIComponent(slug)}`, {
      method: 'GET',
      headers: this.buildHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Capability '${slug}' not found (${res.status})`);
    }
    const json = (await res.json()) as { data: NodalCapabilitySummary };
    return json.data;
  }

  async resolveTask(task: string): Promise<NodalExecutionPlan> {
    const res = await fetch(`${this.endpoint}/api/v1/resolve`, {
      method: 'POST',
      headers: this.buildHeaders(),
      body: JSON.stringify({ task }),
    });
    if (!res.ok) {
      throw new Error(`Task resolution failed (${res.status}): ${await res.text()}`);
    }
    const json = (await res.json()) as { data: NodalExecutionPlan };
    return json.data;
  }

  async runTask(
    task: string,
    options?: { autoExecute?: boolean; requesterType?: string; requesterId?: string }
  ): Promise<NodalExecutionRun> {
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
      throw new Error((errBody as { error?: string }).error || `Run execution failed (${res.status})`);
    }
    const json = (await res.json()) as { data: NodalExecutionRun };
    return json.data;
  }

  async getRun(runId: string): Promise<NodalExecutionRun> {
    const res = await fetch(`${this.endpoint}/api/v1/runs/${encodeURIComponent(runId)}`, {
      method: 'GET',
      headers: this.buildHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Run '${runId}' not found (${res.status})`);
    }
    const json = (await res.json()) as { data: NodalExecutionRun };
    return json.data;
  }

  async submitApproval(
    runId: string,
    payload: {
      approvalId: string;
      decision: 'approved' | 'rejected';
      approverIdentity: string;
    }
  ): Promise<{ approvalId: string; decision: string; run: NodalExecutionRun }> {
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
      throw new Error((errBody as { error?: string }).error || `Approval submission failed (${res.status})`);
    }
    const json = (await res.json()) as { data: { approvalId: string; decision: string; run: NodalExecutionRun } };
    return json.data;
  }

  async registerApiKey(
    name: string,
    scopes: string[] = ['READ', 'INSTALL', 'CONNECT', 'EXECUTE']
  ): Promise<{ api_key: string; credential: { id: string; keyPrefix: string; scopes: string[] } }> {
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
    return (await res.json()) as {
      api_key: string;
      credential: { id: string; keyPrefix: string; scopes: string[] };
    };
  }

  async listConnections(): Promise<{
    mode: string;
    serverVaultEnabled: boolean;
    message: string;
    data: Array<{
      id: string;
      providerSlug: string;
      connectionType: string;
      credentialPreview: string;
      scopes: string[];
      status: string;
    }>;
  }> {
    const res = await fetch(`${this.endpoint}/api/v1/connections`, {
      method: 'GET',
      headers: this.buildHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch connections (${res.status})`);
    }
    return (await res.json()) as any;
  }

  async fetchSkillsManifest(query?: string, all = false): Promise<NodalSkillsManifest> {
    const url = new URL(`${this.endpoint}/.well-known/agent-skills/index.json`);
    if (query) url.searchParams.set('q', query);
    if (all) url.searchParams.set('all', '1');

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: this.buildHeaders({ Accept: 'application/json' }),
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch skills manifest (${res.status})`);
    }
    return (await res.json()) as NodalSkillsManifest;
  }

  async fetchSkillMarkdown(slug: string): Promise<{ markdown: string; digestHeader: string | null }> {
    const clean = slug.toLowerCase().trim();
    const url =
      clean === 'nodal' || clean === 'nodal-universal-capability-layer'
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

  async callMcpTool(name: string, args: Record<string, unknown> = {}): Promise<unknown> {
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
