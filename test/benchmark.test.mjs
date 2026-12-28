import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cases, variants } from "../lab/cases.mjs";
import { parse, complete, outcome, clean, rules } from "../lab/engine.mjs";
import { score, summarize, tally } from "../lab/score.mjs";
const files = ["results", "results-claude", "results-gpt"].map((name) =>
  JSON.parse(
    readFileSync(new URL("../lab/" + name + ".json", import.meta.url)),
  ),
);
test("every label is unique, typed and tied to a scenario", () => {
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  assert.equal(new Set(cases.map((c) => c.message)).size, cases.length);
  assert.equal(cases.length, 100);
  assert.equal(cases.filter((c) => complete(c.expected)).length, 63);
  for (const c of cases) {
    assert.ok(variants[c.variant]);
    const { order, item, quantity } = c.expected;
    if (order !== null) assert.match(order, /^PO-\d{3}$/);
    if (item !== null) assert.match(item, /^[A-Z]{2}-\d{2}$/);
    if (quantity !== null)
      assert.ok(Number.isInteger(quantity) && quantity > 0);
  }
});
test("first match is a baseline, not a pack calculator or SKU suffix", () => {
  assert.equal(parse("two dozen FA-73 units").quantity, null);
  assert.equal(parse("QTY: 8. Revised to 9 units.").quantity, 8);
  assert.deepEqual(parse("PO-222 AB-10 8 units"), {
    order: "PO-222",
    item: "AB-10",
    quantity: 8,
  });
  assert.equal(clean({ item: "null" }).item, null);
});
test("agreement can still release a conflicting quantity", () => {
  const c = cases.find((x) => x.id === "3-4");
  const parsed = parse(c.message);
  assert.equal(outcome(parsed, parsed, c.expected, "agree"), "wrong");
  assert.equal(outcome(c.expected, parsed, c.expected, "filled"), "asked");
});
test("extra reviews and unsafe releases have different consequences", () => {
  const c = cases.find((x) => x.id === "0-2");
  const parsed = parse(c.message);
  assert.equal(outcome(c.expected, parsed, c.expected, "filled"), "good");
  assert.equal(outcome(c.expected, parsed, c.expected, "agree"), "extra");
});
test("missing, reordered or edited records cannot silently change the score", () => {
  for (const mutate of [
    (a) => a.pop(),
    (a) => a.reverse(),
    (a) => (a[1].message = "edited"),
    (a) => delete a[1].output.item,
  ]) {
    const copy = structuredClone(files);
    mutate(copy[0].runs);
    assert.throws(() => score(...copy));
  }
});
test("a second model holds a conflict the parser lets through", () => {
  const i = cases.findIndex((x) => x.id === "3-4");
  const [parser, qwen, claude] = score(...files).map((r) => r.readings[i]);
  const { expected } = cases[i];
  assert.equal(outcome(qwen, parser, expected, "agree"), "wrong");
  assert.equal(claude.quantity, null);
  assert.equal(outcome(qwen, claude, expected, "claude"), "asked");
});
test("no reader can change its own column by checking itself", () => {
  const readers = score(...files);
  for (const [rule, checker] of Object.entries(rules)) {
    const reader = readers.find((r) => r.name === checker);
    if (reader) assert.deepEqual(reader.outcomes[rule], reader.outcomes.filled);
  }
});
test("the counts quoted on the page and in the README match the recordings", () => {
  const readers = score(...files);
  const counts = (name, rule) => {
    const s = summarize(
      readers.find((r) => r.name === name),
      rule,
    );
    return [s.correctRelease, s.wrongRelease, s.extraReview];
  };
  assert.deepEqual(counts("Parser", "filled"), [13, 38, 24]);
  assert.deepEqual(counts("Qwen 1.5B", "filled"), [45, 44, 2]);
  assert.deepEqual(counts("Claude", "filled"), [63, 0, 0]);
  assert.deepEqual(counts("GPT", "filled"), [63, 0, 0]);
  assert.deepEqual(counts("Qwen 1.5B", "agree"), [12, 6, 49]);
  assert.deepEqual(counts("Qwen 1.5B", "claude"), [45, 0, 18]);
  assert.deepEqual(counts("Qwen 1.5B", "gpt"), [45, 0, 18]);
});
test("each square chart draws one cell per message", () => {
  const readers = score(...files);
  for (const rule of Object.keys(rules))
    for (const r of readers) {
      const svg = tally([r], [[r.name, r.name, rule]]);
      const runs = [...svg.matchAll(/M\d+ [\d.]+h(\d+)/g)];
      const drawn = runs.reduce((sum, [, w]) => sum + (Number(w) + 1) / 10, 0);
      assert.equal(drawn, cases.length);
    }
});
test("every rule accounts for every case and a check only removes releases", () => {
  for (const reader of score(...files)) {
    const a = summarize(reader, "filled");
    for (const rule of Object.keys(rules)) {
      const b = summarize(reader, rule);
      assert.equal(
        b.correctRelease + b.wrongRelease + b.neededReview + b.extraReview,
        b.n,
      );
      assert.ok(
        b.wrongRelease <= a.wrongRelease &&
          b.correctRelease <= a.correctRelease,
      );
      assert.equal(a.exact, b.exact);
    }
    const parts = variants.map((_, v) =>
      summarize(
        reader,
        "filled",
        cases.flatMap((c, i) => (v === c.variant ? [i] : [])),
      ),
    );
    for (const key of [
      "exact",
      "correctRelease",
      "wrongRelease",
      "extraReview",
      "neededReview",
    ])
      assert.equal(
        parts.reduce((sum, r) => sum + r[key], 0),
        a[key],
      );
  }
});
