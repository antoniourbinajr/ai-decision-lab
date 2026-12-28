export const fields = ["order", "item", "quantity"];
// The baseline: first match wins, no understanding of corrections or conflicts.
export function parse(message) {
  const order = message.match(/\bPO-\d{3}\b/i)?.[0]?.toUpperCase() ?? null;
  const item =
    message.match(/\b(?!PO-)[a-z]{2}-\d{2}\b/i)?.[0]?.toUpperCase() ?? null;
  // (?<!-) keeps "LM-34 units" from being read as a quantity of 34.
  const qty =
    message.match(/\b(?:qty|quantity)\s*[:=]?\s*(\d+)\b/i) ??
    message.match(/(?<![-\d])(\d+)\s+units?\b/i);
  return { order, item, quantity: qty ? Number(qty[1]) : null };
}
// The small model once returned the text "null" for a missing item. Treat it as missing.
export const clean = (reading) =>
  Object.fromEntries(
    fields.map((f) => [f, reading[f] === "null" ? null : reading[f]]),
  );
export const same = (a, b) => fields.every((f) => a[f] === b[f]);
export const complete = (a) => fields.every((f) => a[f] !== null);
// rule "filled": release when no field is blank.
// rule "agree": also require the parser to have read the same three values.
export const releases = (reading, parsed, rule) =>
  complete(reading) && (rule === "filled" || same(reading, parsed));
// good = right order released, wrong = wrong order released,
// asked = held and a person was needed, extra = held but the message was clear.
export function outcome(reading, parsed, expected, rule) {
  if (releases(reading, parsed, rule))
    return same(reading, expected) ? "good" : "wrong";
  return complete(expected) ? "extra" : "asked";
}
