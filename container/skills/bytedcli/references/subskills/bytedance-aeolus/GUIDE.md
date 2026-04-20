---
name: bytedance-aeolus
description: "Query and explore Aeolus BI/data analytics platform via bytedcli: list authorized datasets and dashboards, get dataset field details (dimensions and metrics), get dataset model info (underlying data source and query), execute SQL queries. Use when tasks mention Aeolus, BI dashboards, datasets, or data analytics queries."
---

# bytedcli Aeolus (Data Analytics Platform)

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

- List dashboards and datasets you have access to
- Get dataset field details (dimensions and metrics)
- Get dataset model info (underlying data source, query, and table schema)
- Execute SQL queries against datasets
- Explore Aeolus BI platform data

## 前置条件

- 使用通用调用方式：`references/invocation.md`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Supported Regions

| Region | Description | Endpoint |
|--------|-------------|----------|
| `cn` | China | data.bytedance.net |
| `sg` | Singapore | aeolus-sg.bytedance.net |
| `va` | US East | aeolus-va.bytedance.net |

## Quick start

```bash
# List authorized datasets and dashboards (region is required)
bytedcli aeolus list-authorized -r va --limit 20

# Filter by type (dashboard or data_set)
bytedcli aeolus list-authorized -r cn --type data_set

# Get dataset field details (dimensions and metrics)
bytedcli aeolus dataset-fields -r va 1576311

# Get dataset model info (underlying query, data source)
bytedcli aeolus dataset-model-info -r va --app-id 1000252 --dataset-id 2109028

# Execute SQL query on dataset
bytedcli aeolus query -r va 1576311 "SELECT \`[p_date]\`, \`[scene]\` FROM \`[DatasetName]\` WHERE \`[p_date]\` = '2026-03-01' LIMIT 10"
```

## SQL Syntax Notes

- **Table name**: Use `` `[DatasetName]` `` format (backticks wrapping brackets)
- **Field names**: Use `` `[Field Name]` `` format (backticks wrapping brackets, same as table name)
- **Partition fields**: Must include partition field in WHERE clause
- Example: `` SELECT `[field1]`, `[field2]` FROM `[My Dataset]` WHERE `[p_date]` = '2026-03-01' LIMIT 10 ``

## Authentication

Aeolus uses ClientID/ClientSecret authentication. Configure in `.aeolus.env` file:

1. Visit the Aeolus Developer Console to get your ClientID and ClientSecret:
   - **CN region**: [data.bytedance.net](https://data.bytedance.net/aeolus/pages/developer/console/certification)
   - **SG region**: [aeolus-sg.bytedance.net](https://aeolus-sg.bytedance.net/pages/developer/console/certification)
   - **VA region**: [aeolus-va.bytedance.net](https://aeolus-va.bytedance.net/pages/developer/console/certification)
2. Create `.aeolus.env` file (choose one location):
   - **Global**: `~/.bytedcli/.aeolus.env` (recommended for npm global install)
   - **Local**: `./.aeolus.env` in current working directory (overrides global)

```bash
# Region-specific credentials
BYTEDCLI_AEOLUS_CN_CLIENT_ID=your_cn_client_id
BYTEDCLI_AEOLUS_CN_CLIENT_SECRET=your_cn_client_secret
BYTEDCLI_AEOLUS_SG_CLIENT_ID=your_sg_client_id
BYTEDCLI_AEOLUS_SG_CLIENT_SECRET=your_sg_client_secret
BYTEDCLI_AEOLUS_VA_CLIENT_ID=your_va_client_id
BYTEDCLI_AEOLUS_VA_CLIENT_SECRET=your_va_client_secret
```

## Notes

- Use `--json` for structured JSON output (global option before subcommand)
- **Region (`-r`) is required** for all data commands
- Dataset ID can be found in `list-authorized` output
- App ID can be found in `list-authorized` JSON output (`app.id` field)
- Partition fields are marked in `dataset-fields` output
- `dataset-fields`, `dataset-model-info` and `query` only work with `data_set` type, not `dashboard`

## References

- `references/aeolus.md`
- `references/invocation.md`
