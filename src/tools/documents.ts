import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HoldedClient } from "../holded-client.js";

const DOC_TYPES = [
  "invoice",
  "salesreceipt",
  "salesorder",
  "estimate",
  "proform",
  "waybill",
  "creditnote",
  "purchase",
  "purchaseorder",
  "purchaserefund",
] as const;

const docTypeSchema = z.enum(DOC_TYPES).describe(
  "Document type: invoice, salesreceipt, salesorder, estimate, proform, waybill, creditnote, purchase, purchaseorder, purchaserefund"
);

export function register(server: McpServer, client: HoldedClient) {
  // ── List documents ──────────────────────────────────────────────
  server.tool(
    "holded_list_documents",
    "List documents of a given type (invoices, estimates, etc.).",
    {
      docType: docTypeSchema,
    },
    async ({ docType }) => {
      const data = await client.request({ path: `/invoicing/v1/documents/${docType}` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Get document ────────────────────────────────────────────────
  server.tool(
    "holded_get_document",
    "Get a single document by type and ID.",
    {
      docType: docTypeSchema,
      documentId: z.string().describe("The document ID"),
    },
    async ({ docType, documentId }) => {
      const data = await client.request({ path: `/invoicing/v1/documents/${docType}/${documentId}` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Create document ─────────────────────────────────────────────
  server.tool(
    "holded_create_document",
    "Create a new document (invoice, estimate, etc.). Requires at least a contactId and items array.",
    {
      docType: docTypeSchema,
      contactId: z.string().describe("Contact ID to associate the document with"),
      items: z
        .array(
          z.object({
            name: z.string().describe("Item name"),
            units: z.number().describe("Quantity"),
            subtotal: z.number().describe("Unit price (before tax)"),
            tax: z.number().optional().describe("Tax percentage (e.g. 21)"),
          })
        )
        .describe("Line items"),
      desc: z.string().optional().describe("Document description / notes"),
      date: z.number().optional().describe("Unix timestamp for document date"),
      notes: z.string().optional().describe("Internal notes"),
      currency: z.string().optional().describe("Currency code (e.g. EUR, USD)"),
      invoiceNum: z.string().optional().describe("Custom document number (e.g. F170009)"),
      numSerieId: z.string().optional().describe("Numbering series ID to use"),
    },
    async ({ docType, ...body }) => {
      const data = await client.request({
        method: "POST",
        path: `/invoicing/v1/documents/${docType}`,
        body,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Pay document ────────────────────────────────────────────────
  server.tool(
    "holded_pay_document",
    "Register a payment against a document.",
    {
      docType: docTypeSchema,
      documentId: z.string().describe("The document ID"),
      amount: z.number().describe("Payment amount"),
      date: z.number().optional().describe("Payment date as Unix timestamp"),
    },
    async ({ docType, documentId, ...body }) => {
      const data = await client.request({
        method: "POST",
        path: `/invoicing/v1/documents/${docType}/${documentId}/pay`,
        body,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Send document ───────────────────────────────────────────────
  server.tool(
    "holded_send_document",
    "Send a document via email to the associated contact.",
    {
      docType: docTypeSchema,
      documentId: z.string().describe("The document ID"),
      emails: z.array(z.string()).optional().describe("Override recipient emails"),
    },
    async ({ docType, documentId, ...body }) => {
      const data = await client.request({
        method: "POST",
        path: `/invoicing/v1/documents/${docType}/${documentId}/send`,
        body,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Get document PDF ────────────────────────────────────────────
  server.tool(
    "holded_get_document_pdf",
    "Get the PDF download URL for a document.",
    {
      docType: docTypeSchema,
      documentId: z.string().describe("The document ID"),
    },
    async ({ docType, documentId }) => {
      const data = await client.request({ path: `/invoicing/v1/documents/${docType}/${documentId}/pdf` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
