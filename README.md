# AI Decision Lab

**When should an order go to a person?** I tested two release rules on 100 synthetic purchase order messages. The same extra check that stopped 38 wrong releases for a small local model also sent 50 clear orders to a person for each of two other models.

Try the conflict in PO-407. The form says 20 and a note says 24. Both the parser and Qwen pick 20, so a rule requiring them to agree still releases an order the buyer needs to clarify.

## Run the recorded experiment

Use Node.js 22 or later. The replay has no dependencies, API keys or model downloads. From the repository root, run

```sh
npm test
npm run score
npm start
```

Open [the local lab](http://127.0.0.1:8080/lab/). Pick a scenario, change the message and switch the release rule. Select a square in the outcome grid to inspect that decision. The browser runs the parser locally and reads saved model outputs. It never submits an order.

For results by scenario and policy, run `node scripts/report.mjs --json`. Run `npm run build` to refresh the HTML totals for browsers without JavaScript. The offline CI check runs the tests and checks that rebuilding leaves those totals unchanged.

## What the experiment measures

```mermaid
flowchart LR
    M[Synthetic message] --> P[First-match parser]
    M --> R[Recorded model extraction]
    P --> G{Release rule}
    R --> G
    G --> D[Release or review]
    D --> S[Score decision]
    K[Expected fields] --> S
```

The extractor returns the PO number, item code and total units. Missing or unresolved values should be null. The rules only see the readings. The scorer checks the decision against the answer key afterward.

* **Filled** releases a message when the reader fills in all three fields.
* **Agree** also requires every field to match the parser. The parser always agrees with itself.

| Reader | Exact matches | Wrong releases, filled | Wrong releases, agree | Clear orders held, filled | Clear orders held, agree |
| --- | ---: | ---: | ---: | ---: | ---: |
| Parser | 31 | 38 | 38 | 24 | 24 |
| Qwen 1.5B | 54 | 44 | 6 | 2 | 49 |
| Claude Haiku 5.5 | 98 | 0 | 0 | 0 | 50 |
| GPT-6.3 Astra | 100 | 0 | 0 | 0 | 50 |

All counts use the same 100 messages. There are 63 complete requests and 37 that need clarification. An exact match includes correctly missing fields. A wrong release has at least one field that disagrees with the key. A clear order held for review costs someone time even if the reader extracted the right values.

Claude missed two exact matches because it discarded known fields on incomplete requests. Both still went to review. On the other hand, the agreement rule held 50 clear orders each for Claude and GPT without preventing an additional wrong release on this set.

## Cases and limits

The [original 20 messages](lab/cases.mjs) cover four orders with five variations each. I kept the original recordings and froze [80 additional messages](lab/challenge.mjs) before inference. Each of the eight new categories has ten examples. They cover pack sizes, revisions, Spanish, distracting numbers, quoted history, split deliveries, unresolved choices and mixed formats.

These are hand-written stress cases with repeated patterns. They are neither independent samples nor an estimate of production accuracy. One recorded answer per message cannot measure run-to-run variation. The baseline uses simple regular expressions. After the first run I fixed a bug that counted the digits in an item code as units. The first Claude run lacked the shared output schema and was discarded. The scorer treats the literal string "null" as a missing field.

## Reproduce or replace the recordings

The [prompt and schema](lab/prompt.mjs), [parser and policy](lab/engine.mjs), [scorer](lab/score.mjs) and raw answers for [Qwen](lab/results.json), [Claude](lab/results-claude.json) and [GPT](lab/results-gpt.json) are included. The first 20 timestamps use each original batch’s completion time. Later timestamps mark individual responses. The recorded runs span December 27 and 28, 2026 UTC.

Optional live runs consume local compute or provider quota and may incur charges. Run them in a clean copy. Each runner replaces its own results file only after the batch finishes. Use trusted synthetic inputs only. The provider CLIs run under your local account.

* **Qwen** uses llama.cpp and Qwen2.5-1.5B-Instruct Q4_K_M. Start the server with `llama-server -m /path/to/qwen2.5-1.5b-instruct-q4_k_m.gguf --host 127.0.0.1 --port 18952 -np 1 -c 2048 --no-webui`, then run `node lab/run.mjs`. The original model file has SHA-256 `6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e`.
* **Claude** needs an authenticated Claude Code CLI with access to the recorded model. Run `node lab/run-claude.mjs`.
* **GPT** needs an authenticated Codex CLI with access to the recorded model. Run `node lab/run-gpt.mjs`.

For an interrupted run, append `--resume` to reuse local checkpoints in `.runs/`. Run without that flag after changing settings. The default is one worker. The new hosted runs used `WORKERS=3`. Regenerate the HTML and review the findings and README after any rerun.

Timing methods differ. Qwen measures a local request on an Apple M4. Claude reports API duration and a list-price estimate. GPT includes CLI startup and network time on a ChatGPT plan with no per-call dollar figure. Parser timing averages 10,000 calls per message. The report uses the median and nearest-rank 95th percentile. Use these measurements to understand the setup, not to rank model speed.
