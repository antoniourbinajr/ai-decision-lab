import { cases, variants } from "./cases.mjs";
import { fields, complete } from "./engine.mjs";
import { score, totals } from "./score.mjs";
const $ = (s) => document.querySelector(s);
const load = async (f) => {
  const r = await fetch(new URL(f, import.meta.url));
  if (!r.ok) throw new Error(f);
  return r.json();
};
const names = { order: "Order", item: "Item", quantity: "Quantity" };
const mark = { good: "✓", wrong: "×", asked: "?", extra: "·" };
const said = {
  good: "Right order released",
  wrong: "Wrong order released",
  asked: "Held for a person",
  extra: "Held, though the message was clear",
};
const ruleName = {
  filled: "every field is filled in",
  agree: "every field is filled in and the parser matches",
  claude: "every field is filled in and Claude matches",
};
let current = cases.findIndex((c) => c.id === "0-4"),
  rule = "filled",
  readers;
const indices = (v) =>
  cases.flatMap((c, i) => (v === -1 || c.variant === v ? [i] : []));
function verdict(outcomes, c) {
  const count = (k) => outcomes.filter((o) => o === k).length;
  const unresolved = fields.find((f) => c.expected[f] === null);
  const reason = unresolved
    ? "Confirm the " +
      names[unresolved].toLowerCase() +
      " before releasing this order."
    : "The correct order is " +
      c.expected.order +
      " for " +
      c.expected.quantity +
      " units of " +
      c.expected.item +
      ".";
  const mistakes = count("wrong");
  if (mistakes)
    return mistakes + " of 4 would release the wrong order. " + reason;
  if (!complete(c.expected)) return "All four would stop for review. " + reason;
  if (count("extra"))
    return count("extra") + " of 4 would hold a clear order. " + reason;
  return "All four would release the correct order.";
}
function draw() {
  const c = cases[current],
    group = indices(c.variant);
  $("#category").value = c.variant;
  $("#group").replaceChildren(
    ...group.map((i, n) => new Option(n + 1 + " of " + group.length, i)),
  );
  $("#group").value = current;
  $("#message").textContent = c.message;
  const outcomes = readers.map((r) => r.outcomes[rule][current]);
  const body = $("#reading tbody");
  body.replaceChildren();
  for (const f of [...fields, "decision"]) {
    const row = body.insertRow();
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = names[f] ?? "Decision";
    row.append(th);
    readers.forEach((r, i) => {
      const cell = row.insertCell();
      if (f === "decision") {
        row.className = "decision";
        cell.className = outcomes[i];
        cell.textContent = said[outcomes[i]];
        return;
      }
      const value = r.readings[current][f];
      cell.textContent = value ?? "Blank";
      if (value !== c.expected[f]) {
        cell.className = "miss";
        const expected = document.createElement("small");
        expected.textContent = "expected " + (c.expected[f] ?? "blank");
        cell.append(expected);
      }
    });
  }
  $("#verdict").textContent = verdict(outcomes, c);
  $("#rule-name").textContent = ruleName[rule];
  $('[name=rule][value="' + rule + '"]').checked = true;
  $("#grid-title").textContent =
    variants[c.variant] + " · " + group.length + " messages";
  const matrix = $("#grid tbody");
  matrix.replaceChildren();
  for (const r of readers) {
    const row = matrix.insertRow();
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = r.name;
    row.append(th);
    const cells = row.insertCell();
    const box = document.createElement("div");
    cells.append(box);
    group.forEach((i, k) => {
      const o = r.outcomes[rule][i],
        button = document.createElement("button");
      button.type = "button";
      button.dataset.index = i;
      button.className = o;
      button.textContent = mark[o];
      button.setAttribute(
        "aria-label",
        r.name + ", message " + (k + 1) + ": " + said[o],
      );
      button.toggleAttribute("data-on", current === i);
      box.append(button);
    });
  }
  summary();
}
function summary() {
  const selected = Number($("#scope").value);
  $("#totals").innerHTML = totals(readers, rule, indices(selected));
}
function open(i, nextRule = rule) {
  current = i;
  rule = nextRule;
  draw();
  $("#bench-title").tabIndex = -1;
  $("#bench-title").focus({ preventScroll: true });
  $("#bench").scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
}
async function init() {
  readers = score(
    ...(await Promise.all(
      ["results.json", "results-claude.json", "results-gpt.json"].map(load),
    )),
  );
  variants.forEach((v, i) => {
    for (const id of ["#category", "#scope"]) $(id).add(new Option(v, i));
  });
  $("#category").onchange = (e) => {
    current = indices(Number(e.target.value))[0];
    draw();
  };
  $("#group").onchange = (e) => {
    current = Number(e.target.value);
    draw();
  };
  $("#next").onclick = () => {
    const ids = indices(cases[current].variant);
    current = ids[(ids.indexOf(current) + 1) % ids.length];
    draw();
  };
  $("#scope").onchange = summary;
  $("#rules").onchange = (e) => {
    rule = e.target.value;
    draw();
  };
  $("#swap").onclick = () => {
    const order = Object.keys(ruleName);
    rule = order[(order.indexOf(rule) + 1) % order.length];
    draw();
  };
  $("#grid").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) open(Number(b.dataset.index));
  };
  document.querySelectorAll(".open").forEach((b) => {
    b.hidden = false;
    b.onclick = () =>
      open(
        cases.findIndex((c) => c.id === b.dataset.case),
        b.dataset.rule,
      );
  });
  draw();
  for (const id of ["#bench", "#live", "#filters"]) $(id).hidden = false;
}
init().catch(() => {
  $("#error").hidden = false;
});
