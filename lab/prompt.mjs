// Shared by every model run.
export const prompt =
  "Extract the final requested purchase order, item code and total quantity in units. Order codes look like PO-123. Item codes look like AB-12. Resolve explicit corrections and number words. If a field is absent or conflicting without a clear correction, return null for that field. Never infer missing information. Return only the JSON object.";
export const schema = {
  type: "object",
  properties: {
    order: { type: ["string", "null"] },
    item: { type: ["string", "null"] },
    quantity: { type: ["integer", "null"] },
  },
  required: ["order", "item", "quantity"],
  additionalProperties: false,
};
