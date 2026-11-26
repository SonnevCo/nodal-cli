#!/usr/bin/env node
import { fileURLToPath } from 'url';
import path from 'path';
import { NodalClient } from './client.js';
import { startMcpBridge } from './mcpBridge.js';
import { installNodalSkill } from './skillsInstaller.js';
import { initNodalEnvironment } from './initConfig.js';
import { loadStoredConfig, saveStoredConfig, getNodalCredentialsPath } from './authConfig.js';
export * from './client.js';
export * from './mcpBridge.js';
export * from './skillsInstaller.js';
export * from './initConfig.js';
export * from './authConfig.js';
function parseFlag(args, flag, shortFlag) {
    for (let i = 0; i < args.length; i++) {
        if ((args[i] === flag || (shortFlag && args[i] === shortFlag)) && args[i + 1]) {
            return args[i + 1];
        }
    }
    return undefined;
}
function printHelp() {
    console.log(`
NODAL (@sonnevhq/nodal) — One Connection for Every AI Capability, Skill & MCP
Endpoint: https://nodal.sonnev.com

Usage:
  npx @sonnevhq/nodal <command> [options]

Commands:
  init                                  Auto-detect clients (Claude, Cursor, Windsurf, VS Code) & configure Nodal MCP
  mcp                                   Run stdio-to-HTTP MCP bridge to https://nodal.sonnev.com/api/mcp
  add <skill> [-a <agent>] [-g]         Fetch SKILL.md from Nodal & install into your coding agent
  skills [query]                        List or filter skills from /.well-known/agent-skills/index.json
  search <query>                        Search 1,470+ capabilities in the Nodal Registry
  inspect <slug>                        Inspect provenance, commit SHA, SHA-256 digest, and scopes
  resolve <task>                        Decompose a natural-language task into an ordered capability plan
  run <task>                            Resolve and execute a capability run on nodal.sonnev.com
  approve <runId> <approvalId> --email  Submit human-in-the-loop approval for a sensitive step
  login [--key <key> | --name <name>]   Authenticate with Nodal and store API key in ~/.nodal/credentials.json
  connect [provider]                    Inspect upstream provider connections managed by Nodal
  doctor                                Run diagnostics against nodal.sonnev.com
  help                                  Show this help message
`);
}
export async function runCli(argv = process.argv.slice(2)) {
    const command = argv[0] || 'help';
    if (command === '--help' || command === '-h' || command === 'help') {
        printHelp();
        return;
    }
    if (command === '--version' || command === '-v' || command === 'version') {
        console.log('@sonnevhq/nodal v0.2.0');
        return;
    }
    const apiKeyFlag = parseFlag(argv, '--api-key', '-k');
    const endpointFlag = parseFlag(argv, '--endpoint');
    const client = new NodalClient({
        apiKey: apiKeyFlag,
        endpoint: endpointFlag,
    });
    switch (command) {
        case 'mcp': {
            startMcpBridge({
                apiKey: apiKeyFlag,
                mcpEndpoint: endpointFlag ? `${endpointFlag.replace(/\/+$/, '')}/api/mcp` : undefined,
            });
            return;
        }
        case 'init': {
            const dryRun = argv.includes('--dry-run');
            const result = initNodalEnvironment({
                apiKey: apiKeyFlag,
                dryRun,
            });
            console.log('Initialized Nodal Universal Capability Layer:');
            console.log(`  Project Config: ${result.projectConfigPath}`);
            console.log('\nMCP Client Auto-Configuration:');
            for (const c of result.configuredClients) {
                const status = c.written ? 'CONFIGURED' : 'SKIPPED (not detected)';
                console.log(`  - ${c.client}: ${status} (${c.configPath})`);
            }
            console.log('\nNext steps:');
            console.log('  1. Install a skill:  npx @sonnevhq/nodal add pm-prd-template');
            console.log('  2. Search registry:  npx @sonnevhq/nodal search "deploy nextjs"');
            return;
        }
        case 'add':
        case 'install': {
            const slug = argv[1];
            if (!slug || slug.startsWith('-')) {
                console.error('Usage: nodal add <skill-slug> [-a <agent>] [-g]');
                process.exit(1);
            }
            const agent = parseFlag(argv, '--agent', '-a') || 'universal';
            const isGlobal = argv.includes('--global') || argv.includes('-g');
            console.log(`Fetching '${slug}' from ${client.endpoint}/.well-known/agent-skills/...`);
            const installed = await installNodalSkill(slug, {
                agent,
                global: isGlobal,
                client,
            });
            console.log(`Installed ${installed.slug} (${installed.bytesWritten} bytes)`);
            console.log(`  Target Agent: ${installed.agent}`);
            console.log(`  Path:         ${installed.targetPath}`);
            console.log(`  SHA-256:      ${installed.sha256}`);
            return;
        }
        case 'skills': {
            const query = argv.slice(1).filter((a) => !a.startsWith('-')).join(' ') || undefined;
            const all = argv.includes('--all');
            const manifest = await client.fetchSkillsManifest(query, all);
            console.log(`Nodal Agent Skills Manifest (${manifest.skills.length} returned, ${manifest.service.totalIndexedCapabilities || manifest.skills.length} total indexed)\n`);
            for (const s of manifest.skills.slice(0, 25)) {
                console.log(`- ${s.name} [${s.category || s.type}]`);
                console.log(`  ${s.description}`);
                console.log(`  Install: npx @sonnevhq/nodal add ${s.slug || s.name}\n`);
            }
            return;
        }
        case 'search': {
            const query = argv.slice(1).filter((a) => !a.startsWith('-')).join(' ');
            if (!query) {
                console.error('Usage: nodal search <query>');
                process.exit(1);
            }
            const results = await client.searchCapabilities(query);
            if (results.length === 0) {
                console.log(`No capabilities matched "${query}".`);
                return;
            }
            console.log(`Found ${results.length} matching capabilities on Nodal:\n`);
            results.slice(0, 15).forEach((cap, idx) => {
                console.log(`${idx + 1}. ${cap.name} [${cap.slug}]`);
                console.log(`   Type: ${cap.type} | Category: ${cap.category} | License: ${cap.trust.license || 'MIT'}`);
                console.log(`   SHA-256: ${cap.source.contentDigestSha256 || 'verified'}`);
                console.log(`   ${cap.description}`);
                console.log(`   Install: npx @sonnevhq/nodal add ${cap.slug}\n`);
            });
            return;
        }
        case 'inspect': {
            const slug = argv[1];
            if (!slug) {
                console.error('Usage: nodal inspect <slug>');
                process.exit(1);
            }
            const cap = await client.inspectCapability(slug);
            console.log('=====================================================');
            console.log(`${cap.name} (${cap.slug})`);
            console.log('=====================================================');
            console.log(`Type:         ${cap.type}`);
            console.log(`Category:     ${cap.category}`);
            console.log(`Provider:     ${cap.provider}`);
            console.log(`License:      ${cap.trust.license || 'MIT'}`);
            console.log(`Git Commit:   ${cap.source.gitCommit || 'verified'}`);
            console.log(`SHA-256:      ${cap.source.contentDigestSha256 || 'verified'}`);
            console.log(`Scopes:       ${cap.technical.requiredScopes.join(', ')}`);
            const deps = cap.resolvedDependencies?.map((d) => d.slug) || [];
            console.log(`Dependencies: ${deps.length > 0 ? deps.join(', ') : 'None'}`);
            console.log(`\nDescription:\n${cap.description}\n`);
            console.log(`Install Command:\n  npx @sonnevhq/nodal add ${cap.slug}`);
            return;
        }
        case 'resolve': {
            const task = argv.slice(1).filter((a) => !a.startsWith('-')).join(' ');
            if (!task) {
                console.error('Usage: nodal resolve <task>');
                process.exit(1);
            }
            const plan = await client.resolveTask(task);
            console.log(`Plan ID: ${plan.planId}`);
            console.log(`Summary: ${plan.summary}\n`);
            plan.steps.forEach((s, idx) => {
                const flag = s.requiresApproval ? '[APPROVAL REQUIRED]' : '[AUTO]';
                console.log(`  ${idx + 1}. ${s.stepId} (${s.capabilitySlug}) — ${s.action} ${flag}`);
            });
            return;
        }
        case 'run': {
            const task = argv.slice(1).filter((a) => !a.startsWith('-')).join(' ');
            if (!task) {
                console.error('Usage: nodal run <task>');
                process.exit(1);
            }
            console.log(`Submitting execution run to ${client.endpoint}/api/v1/runs...`);
            const run = await client.runTask(task);
            console.log(`Run ID: ${run.id}`);
            console.log(`Status: ${run.status.toUpperCase()} (${run.completedSteps}/${run.totalSteps} steps completed)\n`);
            for (const step of run.plan.steps) {
                console.log(`  - [${step.status.toUpperCase()}] ${step.stepId}: ${step.action} (${step.capabilitySlug})`);
            }
            if (run.status === 'awaiting_approval') {
                console.log(`\nRun requires human-in-the-loop approval.`);
                console.log(`Approve via CLI: npx @sonnevhq/nodal approve ${run.id} <approvalId> --email you@domain.com`);
                console.log(`Or in browser:   ${client.endpoint}/console`);
            }
            return;
        }
        case 'approve': {
            const runId = argv[1];
            const approvalId = argv[2];
            const email = parseFlag(argv, '--email', '-e');
            const decision = argv.includes('--reject') ? 'rejected' : 'approved';
            if (!runId || !approvalId || !email) {
                console.error('Usage: nodal approve <runId> <approvalId> --email <human-email> [--reject]');
                process.exit(1);
            }
            const res = await client.submitApproval(runId, {
                approvalId,
                decision,
                approverIdentity: email,
            });
            console.log(`Approval ${res.approvalId} marked as ${res.decision}. Run status: ${res.run.status}`);
            return;
        }
        case 'login': {
            const providedKey = parseFlag(argv, '--key', '-k');
            if (providedKey) {
                const saved = saveStoredConfig({
                    apiKey: providedKey,
                    keyPrefix: `${providedKey.slice(0, 15)}...`,
                });
                console.log(`Saved Nodal API key (${saved.keyPrefix}) to ${getNodalCredentialsPath()}`);
                return;
            }
            const name = parseFlag(argv, '--name', '-n') || `nodal-cli-${process.platform}`;
            console.log(`Provisioning new Nodal API credential ('${name}') at ${client.endpoint}...`);
            const created = await client.registerApiKey(name);
            saveStoredConfig({
                apiKey: created.api_key,
                keyPrefix: created.credential.keyPrefix,
            });
            console.log(`Authenticated with Nodal.`);
            console.log(`  Key Prefix: ${created.credential.keyPrefix}`);
            console.log(`  Scopes:     ${created.credential.scopes.join(', ')}`);
            console.log(`  Saved to:   ${getNodalCredentialsPath()}`);
            return;
        }
        case 'connect': {
            const conn = await client.listConnections();
            console.log(`Nodal Connection Router (${conn.mode})`);
            console.log(`Server Vault Enabled: ${conn.serverVaultEnabled}`);
            console.log(`${conn.message}\n`);
            for (const item of conn.data || []) {
                console.log(`  - ${item.providerSlug}: ${item.status.toUpperCase()} (${item.credentialPreview}) [${item.scopes.join(', ')}]`);
            }
            return;
        }
        case 'doctor': {
            const stored = loadStoredConfig();
            console.log('Running Nodal CLI Diagnostics...\n');
            console.log(`CLI Package:       @sonnevhq/nodal v0.2.0`);
            console.log(`Node Version:      ${process.version}`);
            console.log(`Platform:          ${process.platform}`);
            console.log(`Nodal Endpoint:    ${client.endpoint}`);
            console.log(`MCP Endpoint:      ${client.mcpEndpoint}`);
            console.log(`Credentials Path:  ${getNodalCredentialsPath()}`);
            console.log(`API Key Status:    ${stored.apiKey ? `Configured (${stored.keyPrefix || 'active'})` : 'Anonymous (Free Tier)'}`);
            try {
                const manifest = await client.fetchSkillsManifest();
                console.log(`Remote Registry:   ONLINE (${manifest.service.totalIndexedCapabilities || manifest.skills.length} capabilities available)`);
            }
            catch (err) {
                console.log(`Remote Registry:   OFFLINE or unreachable (${err?.message || 'error'})`);
            }
            return;
        }
        default:
            console.error(`Unknown command: '${command}'`);
            printHelp();
            process.exit(1);
    }
}
// Execute CLI if invoked directly as binary entrypoint
const isDirectRun = (() => {
    try {
        if (!process.argv[1])
            return false;
        const currentFile = fileURLToPath(import.meta.url);
        const invokedFile = path.resolve(process.argv[1]);
        return (currentFile === invokedFile ||
            invokedFile.endsWith('nodal') ||
            invokedFile.endsWith('sonnev-nodal') ||
            invokedFile.endsWith(path.join('dist', 'index.js')));
    }
    catch {
        return false;
    }
})();
if (isDirectRun) {
    runCli().catch((err) => {
        console.error('Nodal CLI Error:', err?.message || err);
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map