// Run one isolated structured extraction per message using the signed-in Codex CLI.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { record } from "./record.mjs";
import { prompt, schema } from "./prompt.mjs";
const model = "gpt-6.3-astra";
await record("results-gpt.json", model, async (message) => {
  const cwd = await mkdtemp(join(tmpdir(), "decision-"));
  try {
    await writeFile(join(cwd, "shape.json"), JSON.stringify(schema));
    const start = performance.now();
    const child = promisify(execFile)(
      "codex",
      [
        "exec",
        "--ignore-user-config",
        "--ignore-rules",
        "--skip-git-repo-check",
        "--ephemeral",
        "--sandbox",
        "read-only",
        "--model",
        model,
        "-c",
        'model_reasoning_effort="low"',
        "--output-schema",
        "shape.json",
        "-o",
        "reply.json",
        "--json",
        prompt + "\n\n" + message,
      ],
      { cwd, timeout: 90000 },
    );
    child.child.stdin.end();
    const { stdout } = await child;
    const ms = Math.round(performance.now() - start);
    if (stdout.includes('"type":"command_execution"'))
      throw Error("Unexpected tool use");
    const output = JSON.parse(await readFile(join(cwd, "reply.json"), "utf8"));
    return { output, ms };
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
