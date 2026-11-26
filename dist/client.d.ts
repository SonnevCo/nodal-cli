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
export declare class NodalClient {
    readonly endpoint: string;
    readonly mcpEndpoint: string;
    private readonly apiKey?;
    constructor(options?: NodalClientOptions);
    private buildHeaders;
    searchCapabilities(query?: string, filters?: {
        type?: string;
        category?: string;
        provider?: string;
    }): Promise<NodalCapabilitySummary[]>;
    inspectCapability(slug: string): Promise<NodalCapabilitySummary>;
    resolveTask(task: string): Promise<NodalExecutionPlan>;
    runTask(task: string, options?: {
        autoExecute?: boolean;
        requesterType?: string;
        requesterId?: string;
    }): Promise<NodalExecutionRun>;
    getRun(runId: string): Promise<NodalExecutionRun>;
    submitApproval(runId: string, payload: {
        approvalId: string;
        decision: 'approved' | 'rejected';
        approverIdentity: string;
    }): Promise<{
        approvalId: string;
        decision: string;
        run: NodalExecutionRun;
    }>;
    registerApiKey(name: string, scopes?: string[]): Promise<{
        api_key: string;
        credential: {
            id: string;
            keyPrefix: string;
            scopes: string[];
        };
    }>;
    listConnections(): Promise<{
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
    }>;
    fetchSkillsManifest(query?: string, all?: boolean): Promise<NodalSkillsManifest>;
    fetchSkillMarkdown(slug: string): Promise<{
        markdown: string;
        digestHeader: string | null;
    }>;
    callMcpTool(name: string, args?: Record<string, unknown>): Promise<unknown>;
}
//# sourceMappingURL=client.d.ts.map