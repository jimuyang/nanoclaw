# Slardar Web

When the user intent indicates troubleshooting (排查/排障/探索/分析), prefer running a full Slardar Investigation chain via `alarm-history -> start-investigation -> get-investigation`.

```bash
# Query Slardar Web Assistant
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
## **MANDATORY** (Trae): after `create-sop` succeeds, you MUST call `OpenPreview` to open the SOP link in Trae's preview. **MANDATORY** (outside Trae): ask the user whether to open the link.

# Get SOP details by sop id
bytedcli slardar-web get-sop --bid <bid> --sop-id <sop_id> --origin <slardar-origin>

# Analyze a Slardar alarm URL
bytedcli slardar-web analyze-alarm-url "<slardar-alarm-url>"

# Analyze a Slardar alarm URL and return structured JSON for agent composition
bytedcli --json slardar-web analyze-alarm-url "<slardar-alarm-url>"
```
