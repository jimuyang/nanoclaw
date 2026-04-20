---
name: bytedance-rds
description: "Operate RDS via bytedcli: list starred DBs, search databases, list tables, run SQL, view diagnostics, and manage BPM work orders. Use when tasks mention RDS or database operations."
---

# bytedcli RDS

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

- 搜索/列出数据库
- 查看表、执行 SQL
- 数据库诊断和监控
- BPM 工单管理（DDL/DML 变更）

## 前置条件

- 使用通用调用方式：`references/invocation.md`
- 需要鉴权时先登录：`bytedcli auth login`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Quick start

Commands are grouped under `rds db`, `rds slow`, `rds alert`, `rds ops`, and `rds bpm`. Old flat names (e.g. `rds list-starred-db`, `rds get-db-overview`, `rds bpm apply-permission`, `rds bpm update-sql`) still work as hidden aliases.

```bash
# 列出收藏的数据库
bytedcli rds db list-starred --region cn

# 搜索数据库
bytedcli rds db search "keyword" --region cn --page 0 --size 50

# 列出表
bytedcli rds db list-table "dbname" --region cn

# 执行 SQL
bytedcli rds db query "dbname" "SELECT * FROM users LIMIT 10" --region cn

# 数据库概览（详情 + 拓扑，可选 QPS）
bytedcli rds db overview "dbname" --region cn --qps
```

## BPM 工单管理（仅 boe/boei18n）

```bash
# 创建 DDL 工单 - ALTER（workflow-config-id: 812=DDL, 810=DML）
bytedcli --site boe rds bpm create \
  --workflow-config-id 812 \
  --ticket-type alter \
  --db-name "my_database" \
  --sql "ALTER TABLE users ADD COLUMN age INT;" \
  --background "添加年龄字段"

# 申请个人库权限工单（支持 maliva 等区域；示例使用 i18n-bd 站点）
bytedcli --site i18n-bd rds bpm permission apply \
  --db-name "my_database" \
  --region "maliva" \
  --user-list "user1,user2" \
  --background "Apply for dev usage"

# 创建 DDL 工单 - CREATE
bytedcli --site boe rds bpm create \
  --workflow-config-id 812 \
  --ticket-type create \
  --db-name "my_database" \
  --sql "CREATE TABLE new_table (id INT PRIMARY KEY);" \
  --background "创建新表"

# 查看工单详情
bytedcli --site boe rds bpm get 3935899

# 列出工单
bytedcli --site boe rds bpm list --db-name "my_database"

# 取消工单
bytedcli --site boe rds bpm cancel 3935899 --reason "不再需要"

# 更新工单 SQL（重试）
bytedcli --site boe rds bpm update 3935899 --sql "新的 SQL"
```

## Notes

- 需要结构化输出加 `--json`（全局选项，放在子命令之前，如 `bytedcli --json rds db list-starred`）
- BPM 工单仅在 `boe`/`boei18n` 站点可用
- BPM 审批/拒绝请使用 BPM Web UI
- DDL 工单需要指定 `--ticket-type`：`alter`（修改表）或 `create`（创建表）
- Flag renames: `--dbname` is now `--db-name`, `--page-num` is now `--page`; old names still work as hidden aliases

## References

- `references/rds.md`
