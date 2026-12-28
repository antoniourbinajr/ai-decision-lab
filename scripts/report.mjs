import { readFileSync } from "node:fs";
import { score, summarize } from "../lab/score.mjs";
import { cases, variants } from "../lab/cases.mjs";
import { rules } from "../lab/engine.mjs";
const readers = score(
  ...["results", "results-claude", "results-gpt"].map((name) =>
    JSON.parse(
      readFileSync(new URL("../lab/" + name + ".json", import.meta.url)),
    ),
  ),
);
const groups = ["All", ...variants];
const report = groups.flatMap((category, k) =>
  Object.keys(rules).flatMap((rule) =>
    readers.map((reader) => ({
      category,
      rule,
      ...summarize(
        reader,
        rule,
        cases.flatMap((c, i) => (!k || c.variant === k - 1 ? [i] : [])),
      ),
    })),
  ),
);
if (process.argv.includes("--json"))
  console.log(JSON.stringify(report, null, 2));
else console.table(report.filter((r) => r.category === "All"));
