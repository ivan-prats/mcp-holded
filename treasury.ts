import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { HoldedClient } from "../holded-client.js";

export function register(server: McpServer, client: HoldedClient) {
  server.tool(
    "holded_list_treasuries",
    "List all treasury / bank accounts.",
    {},
    async () => {
      const data = await client.request({ path: "/invoicing/v1/treasury" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_list_taxes",
    "List all configured tax rates.",
    {},
    async () => {
      const data = await client.request({ path: "/invoicing/v1/taxes" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
