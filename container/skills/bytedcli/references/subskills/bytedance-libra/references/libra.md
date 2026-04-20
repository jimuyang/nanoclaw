# Libra CLI Reference

## libra experiment get

查看实验详情，包含名称、状态、版本配置、owner、流量比例、标签等。

```bash
bytedcli libra experiment get --flight-id <flight_id>
bytedcli --json libra experiment get --flight-id <flight_id>
```

## libra experiment traffic

查看实验流量分配和版本权重。

```bash
bytedcli libra experiment traffic --flight-id <flight_id>
```

## libra experiment report

查看实验报告。不带 `--metric-group` 时列出所有可用指标组。

```bash
# 列出指标组
bytedcli libra experiment report --flight-id <flight_id>

# 查看具体指标组
bytedcli libra experiment report --flight-id <flight_id> --metric-group <metric_group_id>

# 指定日期和合并方式
bytedcli libra experiment report --flight-id <flight_id> --metric-group <metric_group_id> \
  --start 2026-03-18 --end 2026-03-25 --merge-type total

# 查看逐日趋势
bytedcli libra experiment report --flight-id <flight_id> --metric-group <metric_group_id> --trend
```

**选项：**

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `--flight-id <id>` | 实验 Flight ID（必填） | - |
| `--metric-group <id>` | 指标组 ID | 省略则列出所有 |
| `--start <YYYY-MM-DD>` | 开始日期 | 最新有数日期 |
| `--end <YYYY-MM-DD>` | 结束日期 | 最新有数日期 |
| `--merge-type <type>` | `total`(累计)/`sum`(日均)/`avg` | `total` |
| `--trend` | 显示逐日趋势数据 | 关闭 |

**报告字段说明：**

| 列 | 含义 |
|----|------|
| Metric | 指标名称 |
| Version | 实验组名称（对照组不显示，作为 baseline） |
| Mean | 指标均值 |
| Diff% | 相对对照组的变化百分比 |
| P-Value | 统计显著性 p 值 |
| CI | 置信区间 |
| Sig | `*` p<0.05 / `**` p<0.01 / `***` p<0.001 |

## libra experiment list

搜索和筛选实验。`--app-id` 为必填参数。

```bash
# 按 App 列出实验
bytedcli libra experiment list --app-id <app_id>

# 按名称搜索
bytedcli libra experiment list --app-id <app_id> --search "example-experiment"

# 按创建者筛选
bytedcli libra experiment list --app-id <app_id> --creator "demo.user"

# 按状态筛选
bytedcli libra experiment list --app-id <app_id> --status 1
```

**选项：**

| 选项 | 说明 |
|------|------|
| `--app-id <id>` | Libra App ID（必填） |
| `-s, --search <keyword>` | 按名称搜索（数字自动识别为 ID 搜索） |
| `--search-type <type>` | 搜索类型：`id`/`name`/`vid` |
| `--status <n>` | 1=运行中, 2=已停止, 3=已暂停, 4=草稿 |
| `--creator <email>` | 按创建者邮箱前缀筛选 |
| `--page <n>` | 页码，默认 1 |
| `--page-size <n>` | 每页条数，默认 20 |

## libra app list

列出所有可用的 Libra App。

```bash
bytedcli libra app list
```

## libra test-user list

查看实验所有版本的测试用户。

```bash
bytedcli libra test-user list --flight-id <flight_id>
```

## libra test-user add

添加测试用户到实验版本。

```bash
bytedcli libra test-user add --flight-id <flight_id> --uid <uid>

# 指定版本（多实验组时需要）
bytedcli libra test-user add --flight-id <flight_id> --uid <uid> --version <vid>

# 多个 UID（逗号分隔或重复 --uid）
bytedcli libra test-user add --flight-id <flight_id> --uid uid1,uid2
```

## libra test-user delete

从实验版本中删除测试用户。

```bash
bytedcli libra test-user delete --flight-id <flight_id> --uid <uid>
bytedcli libra test-user delete --flight-id <flight_id> --uid uid1,uid2 --version <vid>
```

**test-user 选项：**

| 选项 | 说明 |
|------|------|
| `--flight-id <id>` | 实验 Flight ID（必填） |
| `--uid <uid>` | 测试用户 UID，可逗号分隔或重复使用（必填） |
| `--version <vid>` | 目标版本 ID 或名称（单实验组时自动选择） |

---

## 认证说明

所有命令统一使用 SSO session cookie 认证。

| 步骤 | 说明 |
|------|------|
| 首次登录 | `bytedcli auth login --session`（扫码一次） |
| 后续使用 | 自动复用 session，无需重复扫码 |
| session 过期 | 重新执行 `bytedcli auth login --session` |
