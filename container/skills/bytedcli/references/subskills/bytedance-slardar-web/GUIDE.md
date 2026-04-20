---
name: bytedance-slardar-web
description: "Use bytedcli for Slardar Web/Hybrid querying and alarm-page analysis. Supports Query Assistant, atomic alarm-rule-list and alarm-history calls, parsing monitor alarm pages, and returning structured alarm data for agent composition."
---

# bytedcli Slardar Web

## 如何调用 bytedcli

先选择一种调用方式。下面所有示例默认直接写 `bytedcli`。

```bash
# 方式 1：直接用 npx 运行最新版
NPM_CONFIG_REGISTRY=http://bnpm.byted.org npx -y @bytedance-dev/bytedcli@latest <command> [options]

# 方式 2：先全局安装，再直接调用 bytedcli
NPM_CONFIG_REGISTRY=http://bnpm.byted.org npm install -g @bytedance-dev/bytedcli@latest
bytedcli <command> [options]
```

- 使用 `npx` 时，把后文示例里的 `bytedcli` 替换成 `NPM_CONFIG_REGISTRY=http://bnpm.byted.org npx -y @bytedance-dev/bytedcli@latest`
- 已全局安装时，直接按后文示例执行 `bytedcli ...`

## When to use

- Ask Slardar Web Query Assistant
- Query knowledge about Slardar Web/Hybrid frontend monitoring platform
- Call raw Slardar alarm rule-list and alarm history APIs through bytedcli
- Analyze Slardar alarm page URLs and summarize every alarm metric/rule
- If the user intent indicates troubleshooting (排查/排障/探索/分析), start a Slardar investigation
- Return atomic alarm analysis results for downstream agent composition

## Prerequisites

- Use standard invocation method: `references/invocation.md`
- Login required: `bytedcli auth login`

> Examples omit invocation prefix.

## Investigation policy (must-follow)

If the user intent matches any of these keywords: `排查`, `排障`, `探索`, `分析`, you MUST trigger a Slardar Investigation via `slardar-web start-investigation`.

**Recommended ways to obtain `history_id` (in order):**

1. If the user provides a Slardar alarm page URL: use `slardar-web analyze-alarm-url` to extract `rule_id / bid / site_type / time window`, then call `slardar-web alarm-history` to fetch alarm history and pick a suitable `history_id`.
2. If the user does not have an alarm page URL but can provide `origin + bid + rule_id + start_time + end_time (+ env)`: directly call `slardar-web alarm-history` to obtain `history_id`.
3. If you still cannot get it: ask the user to provide `history_id` (or ask for the alarm page URL / rule_id / time window).

Once you have `history_id`, run:

```bash
bytedcli slardar-web start-investigation --history-id <history_id> --origin <slardar-origin>
```
**MANDATORY**: after `start-investigation` succeeds, automatically call Trae's `OpenPreview` tool to open the Investigation link and print the URL for the user: `https://slardar.bytedance.net/ditto/investigation?investigation_id=<investigation_id>`. Then switch to the browser tab.

Then, when you need details / summaries / final conclusions, run:

```bash
bytedcli slardar-web get-investigation --investigation-id <investigation_id> --origin <slardar-origin>
```
**MANDATORY**: after `get-investigation`, you MUST read and evaluate the `status` field. If `status` is `ongoing`, **tell the user the investigation is still running and they should check progress on the web page**.
**MANDATORY**: after `get-investigation`, parse `sop_data` from the response (it is usually a JSON string) and read `is_default`. If `is_default` is `true`, tell the user this investigation used the official SOP and ask whether they want to create a custom SOP (do NOT output any SOP links for official SOPs). If `is_default` is `false`, tell the user this investigation used a custom SOP and print the SOP link (`https://slardar.bytedance.net/ditto/config-management?bid=<bid>&tab=sop&sop_id=<sop_id>`).

## SOP generation policy (must-follow)

After you finish a data-query / alarm analysis / investigation summary within this skill, you MUST propose an SOP draft based on the context, then ask the user whether they want to create an SOP.

**EXCEPTION**: If the investigation already used a custom SOP (i.e., `is_default` is `false` in the `sop_data` from `get-investigation` response), you MUST NOT propose an SOP draft or ask the user whether they want to create one.

**What you should do:**

1. Draft an SOP `name`, `bid`, `runbook` (step-by-step troubleshooting plan), and `target_metric` (JSON string) from the conversation context and the analysis outputs.
2. Ask the user whether they want to create the SOP now.
3. If the user replies “Yes/是”: present the draft fields and ask the user to confirm or edit them (do NOT create the SOP yet).
4. Confirm required fields with the user: `bid`, `name`, `runbook`, `target_metric` are REQUIRED.
5. If any required field is missing, ask the user to provide it (do not guess).
6. After the user explicitly confirms the final values, create the SOP via:

```bash
bytedcli slardar-web create-sop --bid <bid> --name <name> --runbook <runbook> --target-metric <target_metric> --origin <slardar-origin>
```

**Notes:**

- `target_metric` is typically a JSON string. Keep it as-is and pass it through without schema validation.
- Use `--json` mode when you need machine-readable output for downstream steps.

## Quick start

```bash
# Ask Slardar Web Query Assistant
bytedcli slardar-web query-assistant "查询bid为slardar_test，最近1天的JS错误数，按照错误信息分组"

# Call raw alarm rule-list
bytedcli slardar-web alarm-rule-list --origin <slardar-origin> --bid <bid> --site-type web

# Call raw alarm history
bytedcli slardar-web alarm-history --origin <slardar-origin> --bid <bid> --site-type web --rule-id <rule-id> --start-time <start-time> --end-time <end-time> --env <env>

# Start investigation by alarm history id
bytedcli slardar-web start-investigation --history-id <history_id> --origin <slardar-origin>

# Get investigation details by investigation id
bytedcli slardar-web get-investigation --investigation-id <investigation_id> --origin <slardar-origin>

# Create SOP
bytedcli slardar-web create-sop --bid <bid> --name <name> --runbook <runbook> --target-metric <target_metric> --origin <slardar-origin>
**MANDATORY**: after `create-sop` succeeds, automatically call Trae's `OpenPreview` tool to open the SOP link and print the URL for the user. Then switch to the browser tab.

# Get SOP details by sop id
bytedcli slardar-web get-sop --bid <bid> --sop-id <sop_id> --origin <slardar-origin>

# Analyze a Slardar alarm URL
bytedcli slardar-web analyze-alarm-url "<slardar-alarm-url>"

# Analyze a Slardar alarm URL and let the agent decide how to use the structured JSON output
bytedcli --json slardar-web analyze-alarm-url "<slardar-alarm-url>"
```
