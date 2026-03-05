#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { HoldedClient } from "./holded-client.js";

// ── Tool modules ──────────────────────────────────────────────────
// To add a new tool group: create a file in tools/, export `register`, import here.
import { register as registerContacts } from "./tools/contacts.js";
import { register as registerDocuments } from "./tools/documents.js";
import { register as registerProducts } from "./tools/products.js";
import { register as registerCrm } from "./tools/crm.js";
import { register as registerProjects } from "./tools/projects.js";
import { register as registerTreasury } from "./tools/treasury.js";

// ── Config ────────────────────────────────────────────────────────
const apiKey = process.env.HOLDED_API_KEY;
if (!apiKey) {
  console.error("Error: HOLDED_API_KEY environment variable is required.");
  console.error("Set it in your shell or in claude_desktop_config.json env block.");
  process.exit(1);
}

// ── Bootstrap ─────────────────────────────────────────────────────
const client = new HoldedClient({ apiKey });

const server = new McpServer({
  name: "holded",
  version: "1.0.0",
});

// Register all tool modules
registerContacts(server, client);
registerDocuments(server, client);
registerProducts(server, client);
registerCrm(server, client);
registerProjects(server, client);
registerTreasury(server, client);

// ── Start ─────────────────────────────────────────────────────────
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Use stderr for logging — stdout is reserved for MCP JSON-RPC
  console.error("Holded MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
