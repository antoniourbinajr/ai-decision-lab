# AI Decision Lab

**When should AI stop and ask a person?**

Say a customer's form says 20 and their note says 24. You'd ask which one they want. Some software just picks a number and sends the order.

I built this to see which tools catch that kind of thing, and when a person should look first. I gave the same 100 made-up orders to a simple program and three AI models, then counted the ones they would have sent out wrong.

* **A simple program with no AI:** 38 wrong.
* **Qwen, a small AI that runs on your own computer:** 44 wrong.
* **Claude and GPT:** none wrong. When an order wasn't clear, they left it for a person.

**[Try it live](https://antoniourbinajr.com/lab/)** and see what each one did with every order.

## Does a second check help?

It depends on who's checking. I had a second reader check Qwen, and an order only went out if both read it the same way.

| Who checks Qwen | Sent out wrong | Clear orders stopped for a person |
| --- | ---: | ---: |
| Nobody | 44 | 2 |
| The simple program | 6 | 49 |
| Claude or GPT | 0 | 18 |

Claude and GPT did even better alone. Each one sent out all 63 clear orders with none wrong, so on these messages adding Qwen gains nothing. The check still uses the bigger AI every time, so I'm not claiming it saves time or money.

To see why the checker matters, open PO-407 in the lab. That's the order with 20 on the form and 24 in the note. The simple program and Qwen both pick 20, so they agree and the wrong order still goes out. Claude leaves the quantity blank, so its check stops the order.

These are made-up messages with one recorded answer each. They don't tell you how any of these tools will do on your real orders.

## Run the recorded experiment

Use Node.js 22 or later. The replay has no dependencies, API keys or model downloads. From the repository root, run

```sh
npm test
npm run score
npm start
```

Open [the local lab](http://127.0.0.1:8080/lab/). Pick a scenario, change the message and switch the release rule. Select a square in the outcome grid to inspect that decision. The browser runs the parser locally and reads saved model outputs. It never submits an order.

For results by scenario and policy, run `node scripts/report.mjs --json`. Run `npm run build` to refresh the charts and totals written into the HTML. The offline CI check runs the tests and checks that rebuilding leaves them unchanged.

## What the experiment measures

```mermaid
flowchart LR
    M[Synthetic message] --> P[First-match parser]
    M --> R[Recorded model extraction]
    P --> G{Release rule}
    R --> G
    S2[Second reader, if the rule needs one] --> G
    G --> D[Release or review]
    D --> S[Score decision]
    K[Expected fields] --> S
```

The parser is the simple program from the top of this page. It follows fixed rules and uses no AI. A released order goes out with nobody looking. A held order waits for a person.

The extractor returns the PO number, item code and total units. Missing or unresolved values should be null. The rules only see the readings. The scorer checks the decision against the answer key afterward.

* **Filled** releases a message when the reader fills in all three fields.
* **Agree** also requires every field to match the parser.
* **Claude** and **GPT** also require every field to match that model's recorded answer. The page shows the Claude rule. The GPT rule gave Qwen the same totals and is in the report.

A blank from the second reader never matches a filled field. No reader can check itself, so its own rule leaves its column unchanged.

| Reader | Exact matches | Wrong releases, filled | Wrong releases, agree | Wrong releases, Claude | Clear orders held, filled | Clear orders held, agree | Clear orders held, Claude |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Parser | 31 | 38 | 38 | 0 | 24 | 24 | 50 |
| Qwen 1.5B | 54 | 44 | 6 | 0 | 2 | 49 | 18 |
| Claude Haiku 5.5 | 98 | 0 | 0 | 0 | 0 | 50 | 0 |
| GPT-6.3 Astra | 100 | 0 | 0 | 0 | 0 | 50 | 0 |

All counts use the same 100 messages. There are 63 complete requests and 37 that need clarification. An exact match includes correctly missing fields. A wrong release has at least one field that disagrees with the key. A clear order held for review costs someone time even if the reader extracted the right values.

Claude missed two exact matches because it discarded known fields on incomplete requests. Both still went to review. On the other hand, the parser agreement rule held 50 clear orders each for Claude and GPT without preventing an additional wrong release on this set.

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
