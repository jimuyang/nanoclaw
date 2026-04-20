# TEA（DataOpen / tea-next）

## Command map

- `bytedcli tea search`
  - `--type dashboard_info`：按看板 URL 解析出的 `dashboard_id` 获取看板信息
  - `--type dashboard_reports`：列出看板内报表（包含 report_id / report_type / 简要描述）
- `bytedcli tea get-dsl`
  - 输入：tea-next 报表链接（report）或快照链接（snapshot）
  - 输出：DSL JSON（文本模式会直接打印到 stdout；JSON 模式输出 JSON Lines 的 data=DSL 本体，可直接 pipe 到 `tea query`）
- `bytedcli tea query`
  - 输入：DSL JSON（`--dsl` 或 stdin）
  - 输出：analysis 数据（JSON 模式适合 agent 自动消费）

## Inputs

### Dashboard URL

看板 URL 一般形如：`.../tea-next/project/<project_id>/dashboard/<dashboard_id>`。

### Report URL

报表 URL 一般形如：`.../tea-next/project/<project_id>/event-analysis/<report_id>?dashboardId=<dashboard_id>`。

### Snapshot URL

快照 URL 一般形如：`.../tea-next/project/<project_id>/event-analysis/result/<snapshot_id>`。
