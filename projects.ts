import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { HoldedClient } from "../holded-client.js";

export function register(server: McpServer, client: HoldedClient) {
  // ── Projects ────────────────────────────────────────────────────
  server.tool(
    "holded_list_projects",
    "List all projects.",
    {},
    async () => {
      const data = await client.request({ path: "/projects/v1/projects" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_get_project",
    "Get a single project by ID, including summary.",
    { projectId: z.string().describe("The project ID") },
    async ({ projectId }) => {
      const data = await client.request({ path: `/projects/v1/projects/${projectId}` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_create_project",
    "Create a new project.",
    {
      name: z.string().describe("Project name"),
      contactId: z.string().optional().describe("Associated contact ID"),
      desc: z.string().optional().describe("Description"),
    },
    async (args) => {
      const data = await client.request({
        method: "POST",
        path: "/projects/v1/projects",
        body: args,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Tasks ───────────────────────────────────────────────────────
  server.tool(
    "holded_list_tasks",
    "List all tasks across projects.",
    {},
    async () => {
      const data = await client.request({ path: "/projects/v1/tasks" });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_create_task",
    "Create a new task in a project.",
    {
      name: z.string().describe("Task name"),
      projectId: z.string().describe("Project ID"),
      desc: z.string().optional().describe("Task description"),
    },
    async (args) => {
      const data = await client.request({
        method: "POST",
        path: "/projects/v1/tasks",
        body: args,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // ── Time tracking ───────────────────────────────────────────────
  server.tool(
    "holded_list_project_times",
    "List time entries for a project.",
    { projectId: z.string().describe("The project ID") },
    async ({ projectId }) => {
      const data = await client.request({ path: `/projects/v1/projects/${projectId}/times` });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "holded_create_project_time",
    "Log a time entry for a project.",
    {
      projectId: z.string().describe("The project ID"),
      employeeId: z.string().optional().describe("Employee ID"),
      desc: z.string().optional().describe("Description of work done"),
      duration: z.number().describe("Duration in seconds"),
      date: z.number().optional().describe("Unix timestamp"),
    },
    async ({ projectId, ...body }) => {
      const data = await client.request({
        method: "POST",
        path: `/projects/v1/projects/${projectId}/times`,
        body,
      });
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
