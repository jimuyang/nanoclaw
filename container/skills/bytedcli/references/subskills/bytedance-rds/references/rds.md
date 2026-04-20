# RDS

## 数据库查询

```bash
# 列出收藏的数据库
bytedcli rds db list --region cn --page 1 --size 50

# 搜索数据库
bytedcli rds db search "keyword" --region cn --page 0 --size 50

# 列出表
bytedcli rds db table list "dbname" --region cn

# 执行 SQL
bytedcli rds db query "dbname" "SQL" --region cn
```

## 数据库详情

```bash
# 获取数据库基本信息
bytedcli rds db get "dbname" --region cn

# 数据库概览（详情 + 拓扑，可选 QPS）
bytedcli rds db overview "dbname" --region cn --qps

# 获取拓扑信息
bytedcli rds db topology "dbname" --region cn

# 获取 QPS
bytedcli rds db qps "dbname" --region cn

# 获取 SLA
bytedcli rds db sla "dbname" --region cn

# 获取表结构
bytedcli rds db table schema "dbname" "table" --region cn

# 获取参数配置
bytedcli rds db params "dbname" --region cn
```

## 慢查询与诊断

```bash
# 获取慢查询配置
bytedcli rds slow config "dbname" --region cn

# 列出慢查询 SQL
bytedcli rds slow list "dbname" --region cn --instance <ip> --port 3306

# 列出诊断项
bytedcli rds slow diag "dbname" --region cn --page 0 --size 20

# 列出告警
bytedcli rds alert list "dbname" --region cn

# 列出监控告警
bytedcli rds alert rules "dbname" --region cn

# 获取运维详情
bytedcli rds ops detail "dbname" --region cn
```

## BPM 工单管理（仅 boe/boei18n）

```bash
# 创建 DDL 工单 - ALTER（workflow-config-id: 812=DDL, 810=DML）
bytedcli --site boe rds bpm create \
  --workflow-config-id 812 \
  --ticket-type alter \
  --db-name "my_database" \
  --sql "ALTER TABLE users ADD COLUMN age INT;" \
  --background "变更原因"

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

# 创建 DML 工单（不需要 ticket-type）
bytedcli --site boe rds bpm create \
  --workflow-config-id 810 \
  --db-name "my_database" \
  --sql "UPDATE users SET status = 1 WHERE id = 100;" \
  --background "数据修复"

# 查看工单详情
bytedcli --site boe rds bpm get <record_id>

# 列出工单
bytedcli --site boe rds bpm list --db-name "my_database"
bytedcli --site boe rds bpm list --workflow-config-id 812 --status pending

# 取消工单
bytedcli --site boe rds bpm cancel <record_id> --reason "取消原因"

# 更新工单 SQL
bytedcli --site boe rds bpm update <record_id> --sql "新的 SQL"

# 获取工作流配置
bytedcli --site boe rds bpm get-workflow-config 812
```

## Notes

- BPM 工单仅在 `boe`/`boei18n` 站点可用，需要 `--site boe` 或 `--site boei18n`
- BPM 审批/拒绝请使用 BPM Web UI
- workflow-config-id: 812=DDL（表结构变更），810=DML（数据变更）
- DDL 工单需要 `--ticket-type`：`alter`（修改表）或 `create`（创建表），DML 工单不需要
