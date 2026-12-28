import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { cases } from "./cases.mjs";
import { prompt, schema } from "./prompt.mjs";
import { createHash } from "node:crypto";
const dir = new URL("../.runs/", import.meta.url);
const read = async (file) => JSON.parse(await readFile(file, "utf8"));
export async function record(file, model, extract) {
  const target = new URL(file, import.meta.url);
  const workers = Number(process.env.WORKERS || 1);
  if (!Number.isInteger(workers) || workers < 1 || workers > 4)
    throw Error("WORKERS must be 1 to 4");
  const fingerprint = createHash("sha256")
    .update(
      JSON.stringify([
        model,
        prompt,
        schema,
        cases.map(({ message, id }) => [id, message]),
      ]),
    )
    .digest("hex");
  await mkdir(dir, { recursive: true });
  const queue = [...cases.entries()];
  const runs = [];
  async function worker() {
    while (queue.length) {
      const [i, { id, message }] = queue.shift();
      const cache = new URL(fingerprint + "-" + id + ".json", dir);
      let row;
      if (process.argv.includes("--resume")) {
        try {
          row = await read(cache);
        } catch (e) {
          if (e.code !== "ENOENT") throw e;
        }
      }
      if (!row) {
        row = {
          id,
          message,
          ...(await extract(message)),
          recordedAt: new Date().toISOString(),
        };
        await writeFile(cache, JSON.stringify(row));
        console.log(model, id, row.ms);
      }
      runs[i] = row;
    }
  }
  await Promise.all(Array.from({ length: workers }, worker));
  if (runs.filter(Boolean).length !== cases.length)
    throw Error("Incomplete run");
  const tmp = new URL(file + ".tmp", target);
  await writeFile(
    tmp,
    JSON.stringify({ model, date: new Date().toISOString(), runs }, null, 2) +
      "\n",
  );
  await rename(tmp, target);
}
