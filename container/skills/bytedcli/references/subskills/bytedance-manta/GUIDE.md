---
name: bytedance-manta
description: "Operate Manta (DataLeap) data profiling via bytedcli: create profiling rules, authenticate with DataLeap Manta, and manage data quality tasks. Use when tasks mention Manta, DataLeap data profiling, data quality checks, or creating profiling rules."
---

# bytedcli Manta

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

- DataLeap Manta 数据探查（Profiling）任务管理
- 创建数据探查规则（`profile rule create`）
- 通过浏览器登录 DataLeap Manta（`auth login`）
- 数据质量检查与分析

## Agent Guidance

**鉴权前置（必须）：** Manta 只接受 DataLeap session cookie 鉴权，仅有 JWT 不够。执行任何 Manta 命令前，必须先完成以下步骤：

1. 检查 `puppeteer-core` 是否已安装：`npm ls -g puppeteer-core`
2. 若未安装，先执行 `npm install -g puppeteer-core`
3. 为目标 region 执行浏览器登录：`bytedcli manta auth login --region <region>`
4. 登录完成后再执行后续 Manta 命令

**yarn 队列（自动探测）：** `--yarn-cluster` 和 `--yarn-queue` 是创建探查任务的必填参数。不同区域的队列完全不同，**禁止猜测或编造队列名**。正确做法：
1. 先通过 `bytedcli manta yarn-queues --region <region>` 列出用户有权限的队列
2. 从返回结果中选取合适的队列（优先选 load_rate 较低的）
3. 将队列的 `yarn_cluster` 和 `yarn_queue` 字段分别传给 `--yarn-cluster` 和 `--yarn-queue`

**标准操作流程：**
1. 确保 puppeteer-core 已安装
2. `bytedcli manta auth login --region <region>` — 浏览器登录
3. `bytedcli manta yarn-queues --region <region>` — 探测可用队列
4. `bytedcli manta profile rule create --region <region> --yarn-cluster <cluster> --yarn-queue <queue> ...` — 创建探查任务

**缺参时优先追问：**
- `--region`：用户要操作哪个区域
- `--db-name` + `--tb-name`：目标库表
- `--partitions`：探查哪些分区

## 前置条件

- 使用通用调用方式：`references/invocation.md`
- **必须安装 `puppeteer-core`**：`npm install -g puppeteer-core`
- **必须先登录**：`bytedcli manta auth login --region <region>`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Quick start

Commands are grouped under `manta auth`, `manta yarn-queues`, and `manta profile`.

```bash
# 步骤 1：确保 puppeteer-core 已安装
npm install -g puppeteer-core

# 步骤 2：登录目标区域
bytedcli manta auth login --region va

# 步骤 3：查看可用的 YARN 队列
bytedcli manta yarn-queues --region va

# 步骤 4：使用探测到的队列创建数据探查规则（省略 --columns 会自动探查全部字段）
bytedcli manta profile rule create --region va --db-name demo_db --tb-name demo_table --partitions date=20260401 --yarn-cluster <从步骤3获取> --yarn-queue <从步骤3获取>
```

更多示例：

```bash
# 登录其他区域
bytedcli manta auth login --region cn
bytedcli manta auth login --region sg
bytedcli manta auth login --region eu

# 列出 SG 区域的队列
bytedcli manta yarn-queues --region sg

# 通过 JSON 文件创建（可跳过显式参数）
bytedcli manta profile rule create --body-file ./demo-profile-rule.json
```

## Supported Regions

| Region | Description | Endpoint |
|--------|-------------|----------|
| `cn` | China (default) | data.bytedance.net |
| `sg` | Singapore | dataleap-sg.tiktok-row.net |
| `va` | US East (Virginia) | dataleap-va.tiktok-row.net |
| `eu` | EU | dataleap.tiktok-eu.net |

## Authentication

Manta **只接受 DataLeap session cookie** 鉴权，仅有 SSO JWT 不够。必须通过浏览器登录获取 cookie：

```bash
# 1. 安装 puppeteer-core（仅首次）
npm install -g puppeteer-core

# 2. 登录目标区域（会打开浏览器，完成登录后自动保存 cookie）
bytedcli manta auth login --region <region>
```

Region-to-SSO 映射：
- `cn` → `prod` 站点（ByteDance SSO）
- `sg`、`va`、`eu` → `i18n-tt` 站点（TikTok SSO，需单独登录）

## Notes

- 需要结构化输出加 `--json`（全局参数，放在 `manta` 前面）
- `--columns` 支持简写格式 `name:type,...` 和完整 JSON 数组两种形式；省略时自动获取表 schema 并探查全部字段
- `--partitions` 可重复传入多个分区
- `profile rule create` 在创建成功后会输出 report URL，可直接打开查看 Profiling 结果
- `--yarn-cluster` 和 `--yarn-queue` 是必填项，先通过 `manta yarn-queues` 探测可用队列，不同区域队列不通用，禁止编造

## References

- `references/manta.md`
