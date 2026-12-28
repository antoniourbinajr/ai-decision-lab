// Runs the same cases and prompt as run.mjs through Claude Haiku 5.5 via the Claude Code CLI.
// Each case is a fresh session with no tools, settings or saved history.
import { record } from "./record.mjs";
import { prompt, schema } from "./prompt.mjs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const model = "claude-haiku-5-5";

await record("results-claude.json", model, async (message) => {
  const cwd = await mkdtemp(join(tmpdir(), "lab-"));
  try {
    const child = promisify(execFile)(
      "claude",
      [
        "-p",
        "--model",
        model,
        "--tools",
        "",
        "--strict-mcp-config",
        "--setting-sources",
        "",
        "--no-session-persistence",
        "--output-format",
        "json",
        "--json-schema",
        JSON.stringify(schema),
        "--system-prompt",
        prompt,
        message,
      ],
      { cwd, timeout: 90000 },
    );
    child.child.stdin.end();
    const reply = JSON.parse((await child).stdout);
    if (reply.is_error) throw new Error(reply.result);
    const output = reply.structured_output;
    if (!output) throw new Error("No structured output");
    return { output, ms: reply.duration_api_ms, costUsd: reply.total_cost_usd };
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
