import readline from 'readline';
import { loadStoredConfig } from './authConfig.js';
/**
 * Thin stdio-to-HTTP MCP Bridge pointing exclusively to https://nodal.sonnev.com/api/mcp
 * Reads JSON-RPC 2.0 requests from stdin, forwards to Nodal Streamable HTTP MCP,
 * and writes JSON-RPC 2.0 responses to stdout.
 */
export function startMcpBridge(options = {}) {
    const stored = loadStoredConfig();
    const mcpEndpoint = options.mcpEndpoint || stored.mcpEndpoint || 'https://nodal.sonnev.com/api/mcp';
    const apiKey = options.apiKey || stored.apiKey;
    const rl = readline.createInterface({
        input: process.stdin,
        terminal: false,
    });
    rl.on('line', async (line) => {
        const trimmed = line.trim();
        if (!trimmed)
            return;
        let parsed = null;
        try {
            parsed = JSON.parse(trimmed);
        }
        catch {
            const parseErr = {
                jsonrpc: '2.0',
                id: null,
                error: { code: -32700, message: 'Parse error: invalid JSON on stdin' },
            };
            process.stdout.write(JSON.stringify(parseErr) + '\n');
            return;
        }
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': '@sonnevhq/nodal-mcp-bridge/0.2.0',
        };
        if (apiKey) {
            headers['Authorization'] = `Bearer ${apiKey}`;
        }
        try {
            const response = await fetch(mcpEndpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(parsed),
            });
            if (response.status === 202 || response.status === 204) {
                return;
            }
            const text = await response.text();
            if (!text.trim())
                return;
            process.stdout.write(text.trim() + '\n');
        }
        catch (err) {
            if (parsed && parsed.id !== undefined) {
                const netErr = {
                    jsonrpc: '2.0',
                    id: parsed.id,
                    error: {
                        code: -32000,
                        message: `Nodal MCP Bridge transport error: ${err?.message || 'unreachable'}`,
                    },
                };
                process.stdout.write(JSON.stringify(netErr) + '\n');
            }
        }
    });
    rl.on('close', () => {
        process.exit(0);
    });
}
//# sourceMappingURL=mcpBridge.js.map