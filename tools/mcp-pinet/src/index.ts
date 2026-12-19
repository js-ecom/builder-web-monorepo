import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { z } from "zod";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(process.cwd());

const server = new McpServer({
  name: "pinet-monorepo-mcp",
  version: "0.1.0",
});

server.tool(
  "run_workspace_check",
  "Run a read-only typecheck or build check for a specific workspace filter (e.g. builder-web, api-gateway, @repo/ui-blocks)",
  {
    filter: z.string().min(1),
    task: z.enum(["typecheck", "build"]).default("typecheck"),
  },
  async ({ filter, task }) => {
    const { stdout, stderr } = await execFileAsync(
      "pnpm",
      ["--filter", filter, task],
      {
        cwd: repoRoot,
        shell: true,
        maxBuffer: 10 * 1024 * 1024,
      }
    );

    return {
      content: [
        {
          type: "text",
          text: [stdout, stderr].filter(Boolean).join("\n").trim() || "OK",
        },
      ],
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
