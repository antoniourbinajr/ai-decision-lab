import { record } from "./record.mjs";
import { parse } from "./engine.mjs";
import { prompt, schema } from "./prompt.mjs";
const model = "Qwen2.5-1.5B-Instruct Q4_K_M";
await record("results.json", model, async (message) => {
  const start = performance.now();
  const response = await fetch("http://127.0.0.1:18952/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: message },
      ],
      temperature: 0,
      seed: 42,
      max_tokens: 100,
      response_format: {
        type: "json_schema",
        json_schema: { name: "order", strict: true, schema },
      },
    }),
  });
  const raw = await response.text();
  const ms = Math.round(performance.now() - start);
  if (!response.ok) throw new Error(raw);
  const result = JSON.parse(raw);
  const output = JSON.parse(result.choices[0].message.content);
  const before = performance.now();
  for (let i = 0; i < 10000; i++) parse(message);
  const ruleMs = Number(((performance.now() - before) / 10000).toFixed(6));
  return { output, ms, ruleMs, tokens: result.usage.completion_tokens };
});
