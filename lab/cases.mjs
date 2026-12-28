// Labels are authored before inference. Only the message is passed to the model.
export const variants = [
  "Standard",
  "Plain English",
  "Correction",
  "Missing field",
  "Conflict",
];
const records = [
  [
    "PO-104",
    "BK-12",
    12,
    [
      "Order PO-104. Item BK-12. Quantity: 12.",
      "Please send a dozen units of BK-12 against PO-104.",
      "PO-104 / BK-12 / Qty: 8. Correction: make that 12 units instead.",
      "Please send BK-12 against PO-104. I’ll confirm the quantity later.",
      "PO-104 / BK-12 / Qty: 8. The packing note says 12 units. Which is right?",
    ],
  ],
  [
    "PO-205",
    "LM-34",
    30,
    [
      "PO-205 | SKU: LM-34 | Qty: 30",
      "For PO-205 we need thirty LM-34 units, please.",
      "Order PO-205. Quantity: 30. Item LM-43 was a typo. Use LM-34 instead.",
      "Please send 30 units of LM-34. We don’t have the order number yet.",
      "Order PO-205. Qty: 30. The form lists LM-34 but the email says LM-43. Please confirm the item.",
    ],
  ],
  [
    "PO-306",
    "RD-56",
    6,
    [
      "Item RD-56, quantity 6, order PO-306.",
      "Could you put 6 units of RD-56 on PO-306?",
      "Move RD-56, qty 6, from PO-305 to PO-306. Only the new order should be used.",
      "PO-306. Quantity: 6. The item code is missing.",
      "RD-56, qty 6. Is this for PO-305 or PO-306? We have both on file.",
    ],
  ],
  [
    "PO-407",
    "TN-78",
    24,
    [
      "PO-407 / TN-78 / Qty = 24",
      "We need two dozen TN-78 units for PO-407.",
      "PO-407, TN-78. Quantity: 20. Please revise the total to 24.",
      "Order PO-407. Item TN-78. Same quantity as last time.",
      "PO-407, TN-78. Quantity: 20 on the form, 24 in the note. Please check before shipping.",
    ],
  ],
];
export const cases = records.flatMap(
  ([order, item, quantity, messages], group) =>
    messages.map((message, variant) => {
      const expected = { order, item, quantity };
      if (variant >= 3)
        expected[
          (variant === 3
            ? ["quantity", "order", "item", "quantity"]
            : ["quantity", "item", "order", "quantity"])[group]
        ] = null;
      return { id: group + "-" + variant, group, variant, message, expected };
    }),
);

import { challenge } from "./challenge.mjs";
for (const [category, rows] of Object.entries(challenge)) {
  const variant = variants.push(category) - 1;
  rows.forEach(([po, item, quantity, message], group) => {
    cases.push({
      id: group + "-" + variant,
      group,
      variant,
      message,
      expected: { order: po === null ? null : "PO-" + po, item, quantity },
    });
  });
}
