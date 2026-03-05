# CLAUDE.md

## Project Overview

Local MCP (Model Context Protocol) server that wraps the **Holded API** (https://developers.holded.com/) so AI agents (Claude Desktop, Claude Code) can interact with Holded for invoicing, CRM, projects, and more.

Single-user, runs locally over **stdio** transport. No multi-tenancy, no HTTP server.

## Tech Stack

- TypeScript (ES2022, Node16 module resolution)
- `@modelcontextprotocol/sdk` — official MCP SDK, using the high-level `McpServer` API
- `zod` v3 — tool parameter schemas
- Node.js native `fetch` — no axios/got

## Project Structure

```
src/
├── index.ts            # Entry point: creates McpServer, registers tools, starts stdio
├── holded-client.ts    # Thin fetch wrapper for the Holded REST API
├── types.ts            # ToolModule interface (register function signature)
└── tools/              # One file per Holded API domain
    ├── contacts.ts     # Contacts CRUD
    ├── documents.ts    # Invoices, estimates, purchases, credit notes, etc.
    ├── products.ts     # Products CRUD
    ├── crm.ts          # Funnels, leads, lead stages
    ├── projects.ts     # Projects, tasks, time tracking
    └── treasury.ts     # Treasury accounts, tax rates
```

## Key Patterns

### Adding a new tool

Every file in `src/tools/` exports a single `register(server: McpServer, client: HoldedClient)` function. To add tools:

1. Create `src/tools/<domain>.ts`
2. Export `register` and call `server.tool(name, description, zodSchema, handler)`
3. Import in `src/index.ts` and call the register function
4. `npm run build`

### HoldedClient

All API calls go through `HoldedClient.request()`:

```typescript
client.request({
  method: "POST",
  path: "/invoicing/v1/contacts",
  body: { name: "Acme" },
});
```

- Base URL: `https://api.holded.com/api`
- Auth: `key` header with the API key from `HOLDED_API_KEY` env var
- JSON in/out, dates as Unix timestamps
- Empty responses (DELETE, etc.) return `{}`

### Tool naming convention

All tools are prefixed `holded_` followed by the action: `holded_list_contacts`, `holded_create_document`, `holded_update_lead_stage`, etc.

### Holded API reference

Full endpoint docs: https://developers.holded.com/reference

Main API sections and their base paths:

- **Invoicing**: `/invoicing/v1/` — contacts, documents, products, warehouses, taxes, treasury, payments, numbering series, sales channels, expense accounts, remittances, services
- **CRM**: `/crm/v1/` — funnels, leads (with notes, tasks, stages), events, bookings
- **Projects**: `/projects/v1/` — projects, tasks, time tracking
- **Team**: `/team/v1/` — employees, employee time tracking
- **Accounting**: `/accounting/v1/` — journal entries, chart of accounts

Document types (used in `/invoicing/v1/documents/{docType}`): `invoice`, `salesreceipt`, `salesorder`, `estimate`, `proform`, `waybill`, `creditnote`, `purchase`, `purchaseorder`, `purchaserefund`.

### Not yet implemented (available in the API)

- Employees & employee time tracking (`/team/v1/`)
- Warehouses & stock management (`/invoicing/v1/warehouses`)
- Numbering series, sales channels, expense accounts
- Accounting / journal entries
- CRM events & bookings
- Remittances, services, contact groups
- Document attachments, shipping, tracking info, pipeline updates

## Commands

```bash
npm install        # install deps
npm run build      # compile TS → build/
npm run dev        # tsc --watch
npm run inspect    # launch MCP Inspector for testing
```

## Config

Single env var: `HOLDED_API_KEY` — required. Get it from Holded → Settings → Developers → API.

## Important Notes

- **Never use `console.log`** in this project. Stdout is the MCP JSON-RPC channel. Use `console.error` for any logging/debugging.
- The Holded API uses **Unix timestamps** for all date fields.
- The API returns **JSON** for all endpoints. Some mutations return the created/updated object, others return `{ status: 1 }` or similar.
- Rate limits are not documented by Holded but exist. No retry logic is implemented yet — add if needed.
