// Writes the no-JavaScript totals into lab/index.html from the recorded results.
import { readFile, writeFile } from "node:fs/promises";
import { score, totals } from "../lab/score.mjs";
const at = (f) => new URL("../lab/" + f, import.meta.url);
const json = async (f) => JSON.parse(await readFile(at(f)));
const html = await readFile(at("index.html"), "utf8");
const table = totals(
  score(
    await json("results.json"),
    await json("results-claude.json"),
    await json("results-gpt.json"),
  ),
  "filled",
);
await writeFile(
  at("index.html"),
  html.replace(
    /<div id="totals">[\s\S]*?<\/div>/,
    () => `<div id="totals">${table}</div>`,
  ),
);
