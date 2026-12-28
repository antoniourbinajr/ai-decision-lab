// Writes the static results into lab/index.html from the recorded answers.
import { readFile, writeFile } from "node:fs/promises";
import { score, tally, tallies, totals } from "../lab/score.mjs";
const at = (f) => new URL("../lab/" + f, import.meta.url);
const json = async (f) => JSON.parse(await readFile(at(f)));
const readers = score(
  await json("results.json"),
  await json("results-claude.json"),
  await json("results-gpt.json"),
);
let html = await readFile(at("index.html"), "utf8");
function fill(open, close, content) {
  const start = html.indexOf(open);
  const end = html.indexOf(close, start);
  if (start < 0 || end < 0) throw Error("Missing " + open);
  html = html.slice(0, start + open.length) + content + html.slice(end);
}
fill('<div id="totals">', "</div>", totals(readers, "filled"));
for (const [id, rows] of Object.entries(tallies))
  fill(`<ul class="tally" id="${id}">`, "</ul>", tally(readers, rows));
await writeFile(at("index.html"), html);
