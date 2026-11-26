export interface McpBridgeOptions {
    mcpEndpoint?: string;
    apiKey?: string;
}
/**
 * Thin stdio-to-HTTP MCP Bridge pointing exclusively to https://nodal.sonnev.com/api/mcp
 * Reads JSON-RPC 2.0 requests from stdin, forwards to Nodal Streamable HTTP MCP,
 * and writes JSON-RPC 2.0 responses to stdout.
 */
export declare function startMcpBridge(options?: McpBridgeOptions): void;
//# sourceMappingURL=mcpBridge.d.ts.map