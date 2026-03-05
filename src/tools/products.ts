import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HoldedClient } from "../holded-client.js";

export function register(server: McpServer, client: HoldedClient) {
  server.tool(
    "holded_list_products",
    "List all products in Holded.",
    {},
    async () => {
      const data = await client.request({ path: "/invoicing/v1/products" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_get_product",
    "Get a single product by ID.",
    { productId: z.string().describe("The Holded product ID") },
    async ({ productId }) => {
      const data = await client.request({ path: `/invoicing/v1/products/${productId}` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_create_product",
    "Create a new product.",
    {
      name: z.string().describe("Product name"),
      price: z.number().optional().describe("Unit price"),
      tax: z.number().optional().describe("Tax percentage"),
      sku: z.string().optional().describe("SKU / reference code"),
      desc: z.string().optional().describe("Product description"),
      kind: z.enum(["product", "service"]).optional().describe("Product or service"),
    },
    async (args) => {
      const data = await client.request({
        method: "POST",
        path: "/invoicing/v1/products",
        body: args,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_update_product",
    "Update an existing product.",
    {
      productId: z.string().describe("The Holded product ID"),
      name: z.string().optional().describe("Product name"),
      price: z.number().optional().describe("Unit price"),
      tax: z.number().optional().describe("Tax percentage"),
      sku: z.string().optional().describe("SKU / reference code"),
      desc: z.string().optional().describe("Product description"),
    },
    async ({ productId, ...body }) => {
      const data = await client.request({
        method: "PUT",
        path: `/invoicing/v1/products/${productId}`,
        body,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
