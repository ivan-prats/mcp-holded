import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HoldedClient } from "../holded-client.js";

export function register(server: McpServer, client: HoldedClient) {
  // ── Funnels (pipelines) ─────────────────────────────────────────
  server.tool(
    "holded_list_funnels",
    "List all CRM funnels / pipelines.",
    {},
    async () => {
      const data = await client.request({ path: "/crm/v1/funnels" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Leads ───────────────────────────────────────────────────────
  server.tool(
    "holded_list_leads",
    "List all CRM leads.",
    {},
    async () => {
      const data = await client.request({ path: "/crm/v1/leads" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_get_lead",
    "Get a single lead by ID.",
    { leadId: z.string().describe("The lead ID") },
    async ({ leadId }) => {
      const data = await client.request({ path: `/crm/v1/leads/${leadId}` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_create_lead",
    "Create a new CRM lead.",
    {
      name: z.string().describe("Lead name"),
      funnelId: z.string().optional().describe("Funnel ID to place the lead in"),
      stageId: z.string().optional().describe("Stage ID within the funnel"),
      contactId: z.string().optional().describe("Associated contact ID"),
      amount: z.number().optional().describe("Deal value"),
      notes: z.string().optional().describe("Notes"),
    },
    async (args) => {
      const data = await client.request({
        method: "POST",
        path: "/crm/v1/leads",
        body: args,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_update_lead",
    "Update an existing CRM lead.",
    {
      leadId: z.string().describe("The lead ID"),
      name: z.string().optional().describe("Lead name"),
      amount: z.number().optional().describe("Deal value"),
      notes: z.string().optional().describe("Notes"),
    },
    async ({ leadId, ...body }) => {
      const data = await client.request({
        method: "PUT",
        path: `/crm/v1/leads/${leadId}`,
        body,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_update_lead_stage",
    "Move a lead to a different stage in its funnel.",
    {
      leadId: z.string().describe("The lead ID"),
      stageId: z.string().describe("Target stage ID"),
    },
    async ({ leadId, stageId }) => {
      const data = await client.request({
        method: "PUT",
        path: `/crm/v1/leads/${leadId}/stages`,
        body: { stageId },
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
