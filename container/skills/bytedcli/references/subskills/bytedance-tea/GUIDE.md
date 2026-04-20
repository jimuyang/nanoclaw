---
name: bytedance-tea
description: "Operate TEA (DataOpen / tea-next) via bytedcli: search dashboard info and dashboard reports, fetch report DSL from tea-next URLs, and query analysis data by DSL. Use when tasks mention TEA, tea-next dashboards, reports, snapshots, DSL, or DataOpen access_token."
---

# bytedcli TEA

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

- 需要从 tea-next 看板 / 报表链接提取 DSL
- 需要用 DSL 调用 TEA DataOpen 接口查询报表数据
- 需要查看有权限的看板信息 / 看板内报表列表

## Prerequisites

TEA 命令需要配置以下环境变量（建议在运行 shell 或 CI 环境中配置）：

```env
TEA_APP_ID=123456
TEA_APP_SECRET=***
```

也可以用命令行参数覆盖：`--app-id/--app-secret`。

## Quick start

```bash
# 看板信息
bytedcli tea search --type dashboard_info --url https://data.example.net/tea-next/project/3/dashboard/7446993126637437450

# 看板内报表列表
bytedcli tea search --type dashboard_reports --url https://data.example.net/tea-next/project/3/dashboard/7446993126637437450

# 从报表 URL 获取 DSL（report 类型）
bytedcli tea get-dsl --url https://data.example.net/tea-next/project/3/event-analysis/7447021494577660443?dashboardId=7446993126637437450

# 从快照 URL 获取 DSL（snapshot 类型）
bytedcli tea get-dsl --url https://data.example.net/tea-next/project/3/event-analysis/result/zaa4ac0427bb59b3fbc4589

# 获取 DSL 后直接查询（建议加 --json 便于机器读取）
bytedcli --json tea get-dsl --url https://data.example.net/tea-next/project/3/event-analysis/7447021494577660443 | \
  bytedcli --json tea query
```

## Notes

- `tea search` 会从 URL 自动解析 `project_id` 与 `dashboard_id`。
- `tea get-dsl` 支持从 stdin 读取 URL；`tea query` 支持从 stdin 读取 DSL JSON。
