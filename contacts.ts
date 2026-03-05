import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HoldedClient } from "../holded-client.js";

export function register(server: McpServer, client: HoldedClient) {
  // ── List contacts ───────────────────────────────────────────────
  server.tool(
    "holded_list_contacts",
    "List all contacts in Holded. Returns an array of contact objects.",
    {},
    async () => {
      const data = await client.request({ path: "/invoicing/v1/contacts" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Get single contact ──────────────────────────────────────────
  server.tool(
    "holded_get_contact",
    "Get a single contact by ID.",
    { contactId: z.string().describe("The Holded contact ID") },
    async ({ contactId }) => {
      const data = await client.request({ path: `/invoicing/v1/contacts/${contactId}` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Create contact ──────────────────────────────────────────────
  server.tool(
    "holded_create_contact",
    "Create a new contact in Holded.",
    {
      name: z.string().describe("Contact name"),
      email: z.string().optional().describe("Email address"),
      phone: z.string().optional().describe("Phone number"),
      vatnumber: z.string().optional().describe("VAT / Tax ID number"),
      type: z.enum(["client", "supplier", "creditor", "debtor"]).optional().describe("Contact type"),
      tradeName: z.string().optional().describe("Trade name"),
      address: z.string().optional().describe("Street address"),
      city: z.string().optional().describe("City"),
      postalCode: z.string().optional().describe("Postal code"),
      province: z.string().optional().describe("Province / State"),
      country: z.string().optional().describe("Country code (e.g. ES, US)"),
    },
    async (args) => {
      const data = await client.request({
        method: "POST",
        path: "/invoicing/v1/contacts",
        body: args,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Update contact ──────────────────────────────────────────────
  server.tool(
    "holded_update_contact",
    "Update an existing contact.",
    {
      contactId: z.string().describe("The Holded contact ID"),
      name: z.string().optional().describe("Contact name"),
      email: z.string().optional().describe("Email address"),
      phone: z.string().optional().describe("Phone number"),
      vatnumber: z.string().optional().describe("VAT / Tax ID number"),
    },
    async ({ contactId, ...body }) => {
      const data = await client.request({
        method: "PUT",
        path: `/invoicing/v1/contacts/${contactId}`,
        body,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
