export interface ClientConfigStatus {
    client: string;
    configPath: string;
    detected: boolean;
    written: boolean;
}
export declare function initNodalEnvironment(options?: {
    cwd?: string;
    apiKey?: string;
    dryRun?: boolean;
}): {
    projectConfigPath: string;
    configuredClients: ClientConfigStatus[];
};
//# sourceMappingURL=initConfig.d.ts.map