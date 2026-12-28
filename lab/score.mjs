import { cases } from "./cases.mjs";
import { parse, clean, same, outcome, fields, rules } from "./engine.mjs";

function check(source) {
  if (source.runs.length !== cases.length)
    throw Error("Incomplete results for " + source.model);
  for (const [i, row] of source.runs.entries()) {
    if (row.id !== cases[i].id || row.message !== cases[i].message)
      throw Error("Case mismatch at " + i);
    if (!Number.isFinite(row.ms) || row.ms < 0)
      throw Error("Invalid duration at " + i);
    for (const f of fields) {
      const v = row.output[f];
      if (
        v !== null &&
        !(f === "quantity" ? Number.isInteger(v) : typeof v === "string")
      )
        throw Error("Invalid " + f + " at " + i);
    }
  }
}
export function score(qwen, claude, gpt) {
  if (qwen.runs.some((r) => !Number.isFinite(r.ruleMs) || r.ruleMs < 0))
    throw Error("Invalid parser timing");
  const parsed = cases.map((c) => parse(c.message));
  const readers = [
    {
      name: "Parser",
      readings: parsed,
      runs: qwen.runs.map((r) => ({ ms: r.ruleMs })),
    },
  ];
  for (const [name, source] of [
    ["Qwen 1.5B", qwen],
    ["Claude", claude],
    ["GPT", gpt],
  ]) {
    check(source);
    readers.push({
      name,
      readings: source.runs.map((r) => clean(r.output)),
      runs: source.runs,
    });
  }
  for (const r of readers) {
    r.outcomes = Object.fromEntries(
      Object.entries(rules).map(([rule, checker]) => {
        const check = readers.find((x) => x.name === checker)?.readings;
        return [
          rule,
          cases.map((c, i) =>
            outcome(r.readings[i], check?.[i], c.expected, rule),
          ),
        ];
      }),
    );
  }
  return readers;
}
export function summarize(r, rule, indices = cases.map((_, i) => i)) {
  const rows = indices.map((i) => r.outcomes[rule][i]);
  const count = (key) => rows.filter((o) => o === key).length;
  const ms = r.runs
    ? indices.map((i) => r.runs[i].ms).sort((a, b) => a - b)
    : [];
  const n = indices.length;
  return {
    reader: r.name,
    n,
    exact: indices.filter((i) => same(r.readings[i], cases[i].expected)).length,
    correctRelease: count("good"),
    wrongRelease: count("wrong"),
    neededReview: count("asked"),
    extraReview: count("extra"),
    medianMs: ms.length
      ? (ms[Math.floor((n - 1) / 2)] + ms[Math.floor(n / 2)]) / 2
      : null,
    p95Ms: ms.length ? ms[Math.ceil(n * 0.95) - 1] : null,
    estimateUsd: r.runs?.every((x) => Number.isFinite(x.costUsd))
      ? Number(indices.reduce((s, i) => s + r.runs[i].costUsd, 0).toFixed(5))
      : null,
  };
}
export function totals(readers, rule, indices) {
  const stats = readers.map((r) => summarize(r, rule, indices));
  const seconds = (ms) => (ms < 1 ? "&lt;1 ms" : (ms / 1000).toFixed(1) + " s");
  const rows = [
    ["Exact matches", (r) => r.exact + " / " + r.n],
    ["Correct releases", (r) => r.correctRelease],
    ["Wrong releases", (r) => r.wrongRelease, "bad"],
    ["Needed reviews", (r) => r.neededReview],
    ["Clear orders held", (r) => r.extraReview],
    ["Median time", (r) => seconds(r.medianMs)],
    ["95th percentile", (r) => seconds(r.p95Ms)],
    [
      "API estimate",
      (r) =>
        r.estimateUsd != null
          ? "$" + r.estimateUsd.toFixed(3)
          : r.reader === "GPT"
            ? "N/A"
            : "Local",
    ],
  ];
  return (
    "<table><thead><tr><td></td>" +
    stats.map((r) => `<th scope="col">${r.reader}</th>`).join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        ([label, get, cls]) =>
          `<tr><th scope="row">${label}</th>` +
          stats
            .map(
              (r) =>
                `<td${cls && get(r) > 0 ? ' class="bad"' : ""}>${get(r)}</td>`,
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table>"
  );
}

// Each chart is a 10 by 10 square with one cell per message, filled row by row.
// A run of cells is one line. The dash pattern in lab.css cuts it into squares.
function cells(from, n) {
  let d = "";
  for (let i = from; i < from + n; i = (Math.floor(i / 10) + 1) * 10) {
    const end = Math.min(from + n, (Math.floor(i / 10) + 1) * 10);
    const row = Math.floor(i / 10) * 10;
    d += `M${(i % 10) * 10} ${row + 4.5}h${(end - i) * 10 - 1}`;
  }
  return d;
}
export function tally(readers, rows) {
  return rows
    .map(([label, name, rule]) => {
      const s = summarize(
        readers.find((r) => r.name === name),
        rule,
      );
      let from = 0;
      const squares = [
        ["wrong", s.wrongRelease],
        ["good", s.correctRelease],
        ["extra", s.extraReview],
        ["asked", s.neededReview],
      ]
        .map(([state, n]) => {
          const d = cells(from, n);
          from += n;
          return n ? `<path class="${state}" d="${d}"/>` : "";
        })
        .join("");
      return (
        `<li><strong>${label}</strong>` +
        `<svg viewBox="0 0 99 99" aria-hidden="true">${squares}</svg>` +
        `<span class="count${s.wrongRelease ? " bad" : ""}"><b>${s.wrongRelease}</b> wrong</span>` +
        `<span class="held">${s.extraReview} clear ones stopped</span></li>`
      );
    })
    .join("");
}
export const tallies = {
  "tally-readers": [
    ["Simple program", "Parser", "filled"],
    ["Qwen, a small AI", "Qwen 1.5B", "filled"],
    ["Claude", "Claude", "filled"],
    ["GPT", "GPT", "filled"],
  ],
  "tally-checks": [
    ["Qwen alone", "Qwen 1.5B", "filled"],
    ["Program checks Qwen", "Qwen 1.5B", "agree"],
    ["Claude checks Qwen", "Qwen 1.5B", "claude"],
    ["Claude alone", "Claude", "filled"],
  ],
};
