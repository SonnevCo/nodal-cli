export interface NodalStoredConfig {
    endpoint: string;
    mcpEndpoint: string;
    apiKey?: string;
    keyPrefix?: string;
    defaultAgent?: string;
    updatedAt: string;
}
export declare function getNodalConfigDir(): string;
export declare function getNodalCredentialsPath(): string;
export declare function loadStoredConfig(): NodalStoredConfig;
export declare function saveStoredConfig(update: Partial<NodalStoredConfig>): NodalStoredConfig;
//# sourceMappingURL=authConfig.d.ts.map