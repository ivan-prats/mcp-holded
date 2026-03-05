import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { HoldedClient } from "./holded-client.js";

export interface ToolModule {
  register(server: McpServer, client: HoldedClient): void;
}
