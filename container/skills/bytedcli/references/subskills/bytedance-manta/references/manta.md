# Manta (DataLeap) CLI Reference

Manta is part of the DataLeap platform for data profiling and quality management. This CLI provides commands to create profiling rules and authenticate with DataLeap Manta.

Supported regions: `cn`, `sg`, `va`, `eu`.

## Commands

### auth login

Login to DataLeap Manta via browser. Requires `puppeteer-core` installed globally.

```bash
bytedcli manta auth login [options]
```

**Options:**
- `--region <region>` - Region (default: "cn")

**Examples:**
```bash
bytedcli manta auth login
bytedcli manta auth login --region cn
bytedcli manta auth login --region va
```

---

### yarn-queues

List available YARN queues for the current user in a given region. Use this to discover valid `--yarn-cluster` and `--yarn-queue` values before creating profiling rules.

```bash
bytedcli manta yarn-queues [options]
```

**Options:**
- `--region <region>` - Region (default: "cn")
- `-u, --username <username>` - Username (defaults to server-side identity)

**Examples:**
```bash
bytedcli manta yarn-queues --region va
bytedcli manta yarn-queues --region sg --username demo-user
bytedcli --json manta yarn-queues --region va
```

**Output:** Each queue is displayed as `region/idc/yarn_cluster/yarn_queue (load: X%)`. Use the `yarn_cluster` and `yarn_queue` fields as `--yarn-cluster` and `--yarn-queue` when creating profiling rules.

---

### profile rule create

Create a data profiling rule on the DataLeap Manta platform.

```bash
bytedcli manta profile rule create [options]
```

**Options:**
- `--region <region>` - Region (default: "cn")
- `--db-name <name>` - Database name (required unless `--body-file`)
- `--tb-name <name>` - Table name (required unless `--body-file`)
- `--partitions <partition>` - Partitions, repeatable (e.g. `date=20260331`)
- `--columns <spec>` - Profile columns: simple `name:type,...` or full JSON array; prefix `@` to read JSON from file; 省略时自动获取表 schema 探查全部字段
- `--engine-strategy <strategy>` - Engine strategy (default: "auto")
- `--description <desc>` - Description
- `--where-condition <cond>` - SQL WHERE condition
- `--yarn-cluster <cluster>` - YARN cluster (e.g. `virtual-sg`)
- `--yarn-queue <queue>` - YARN queue (e.g. `root.example_queue`)
- `--queue-idc <idc>` - Queue IDC (default: "virtual")
- `--body-file <path>` - Full JSON request body file (overrides all other options)
- `--cookie <cookie>` - DataLeap cookie string (or set `BYTEDCLI_MANTA_COOKIE` env var)

**Examples:**

```bash
# SG region with inline columns
bytedcli manta profile rule create --region sg --db-name demo_db --tb-name demo_table --partitions date=20260331 --columns region:string,age:int --yarn-cluster virtual-sg --yarn-queue root.example_queue

# CN region
bytedcli manta profile rule create --region cn --db-name demo_db --tb-name demo_table --partitions date=20260401 --columns id:int,name:string --yarn-cluster virtual-cn --yarn-queue root.example_queue

# VA region
bytedcli manta profile rule create --region va --db-name demo_db --tb-name demo_table --partitions date=20260401 --columns id:int,name:string --yarn-cluster virtual-va --yarn-queue root.example_queue

# EU region
bytedcli manta profile rule create --region eu --db-name demo_db --tb-name demo_table --partitions date=20260401 --columns id:int,name:string --yarn-cluster virtual-eu --yarn-queue root.example_queue

# From JSON file
bytedcli manta profile rule create --body-file ./demo-profile-rule.json
```

**Notes:**
- `--columns` 省略时，自动调用 `getTableSchema` 获取全部字段并按类型生成默认 profile_list
- `--columns` 简写格式的 `profile_list` 按类型自动推导：string → `[null, enum, empty]`，numeric → `[null, enum, statistic, zero]`
- When `--yarn-cluster` or `--yarn-queue` is provided, a queue config is included in `extra_conf`
- On success, the response includes report URLs for each partition that can be opened to view profiling results

---

## Supported Regions

| Region | Description | API Base URL |
|--------|-------------|--------------|
| `cn` | China (default) | `https://data.bytedance.net/newmanta_api/v3` |
| `sg` | Singapore | `https://dataleap-sg.tiktok-row.net/newmanta_sg_api/v3` |
| `va` | US East (Virginia) | `https://dataleap-va.tiktok-row.net/newmanta_i18n_api/v3` |
| `eu` | EU | `https://dataleap.tiktok-eu.net/newmanta_tx_api/v3` |

## Authentication

Manta uses DataLeap session cookies. Authentication methods (in priority order):

1. `BYTEDCLI_MANTA_COOKIE` environment variable
2. Saved session cookies from `bytedcli manta auth login`
3. SSO session bootstrap (auto-follows redirects from SSO to DataLeap)

Region-to-site mapping:
- `cn` → `prod` site (ByteDance SSO)
- `sg`, `va`, `eu` → `i18n-tt` site (TikTok SSO)

Ensure you are logged in for the target site:

```bash
# For cn region
bytedcli auth login

# For sg/va/eu regions (TikTok SSO)
BYTEDCLI_CLOUD_SITE=i18n-tt bytedcli auth login
```

Or use the dedicated Manta browser login for full cookie support:

```bash
bytedcli manta auth login --region sg
```
