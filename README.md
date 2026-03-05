# Holded MCP Server

A local MCP server that exposes the [Holded API](https://developers.holded.com/) as tools for AI agents (Claude Desktop, Claude Code, etc.).

## Quick Start

```bash
# Install dependencies
npm install

# Build
npm run build

# Test with the MCP Inspector
HOLDED_API_KEY=your_key_here npm run inspect
```

## Connect to Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "holded": {
      "command": "node",
      "args": ["/absolute/path/to/holded-mcp-server/build/index.js"],
      "env": {
        "HOLDED_API_KEY": "your_holded_api_key_here"
      }
    }
  }
}
```

Restart Claude Desktop. You'll see the tools icon — click it to verify the Holded tools are listed.

## Connect to Claude Code

```bash
claude mcp add holded -- node /absolute/path/to/holded-mcp-server/build/index.js
# Then set the env var in your shell: export HOLDED_API_KEY=your_key
```

## Available Tools

### Contacts
- `holded_list_contacts` — List all contacts
- `holded_get_contact` — Get contact by ID
- `holded_create_contact` — Create contact
- `holded_update_contact` — Update contact

### Documents (Invoices, Estimates, etc.)
- `holded_list_documents` — List by type (invoice, estimate, purchase, etc.)
- `holded_get_document` — Get by type + ID
- `holded_create_document` — Create with line items
- `holded_pay_document` — Register payment
- `holded_send_document` — Email to contact
- `holded_get_document_pdf` — Get PDF URL

### Products
- `holded_list_products` / `holded_get_product` / `holded_create_product` / `holded_update_product`

### CRM
- `holded_list_funnels` — List pipelines
- `holded_list_leads` / `holded_get_lead` / `holded_create_lead` / `holded_update_lead`
- `holded_update_lead_stage` — Move lead between stages

### Projects & Tasks
- `holded_list_projects` / `holded_get_project` / `holded_create_project`
- `holded_list_tasks` / `holded_create_task`
- `holded_list_project_times` / `holded_create_project_time`

### Treasury
- `holded_list_treasuries` — Bank accounts
- `holded_list_taxes` — Tax rates

## Adding New Tools

1. Create a new file in `src/tools/` (e.g. `src/tools/employees.ts`)
2. Export a `register(server, client)` function
3. Import and call it in `src/index.ts`
4. Run `npm run build`

Example skeleton:

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HoldedClient } from "../holded-client.js";

export function register(server: McpServer, client: HoldedClient) {
  server.tool(
    "holded_list_employees",
    "List all employees.",
    {},
    async () => {
      const data = await client.request({ path: "/team/v1/employees" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
```

## Dev

```bash
npm run dev    # watch mode for TypeScript
npm run build  # one-shot build
npm run inspect # MCP Inspector UI
```
