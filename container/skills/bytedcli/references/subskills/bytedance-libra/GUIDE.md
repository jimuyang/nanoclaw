---
name: bytedance-libra
description: "Operate Libra/DataTester A/B testing platform via bytedcli: view experiment details, report data with metrics/P-Value/significance, search experiments, manage test users. Use when tasks mention Libra, A/B test, experiment, flight, metric group, DataTester, experiment report, P-Value, significance, traffic allocation, test user, or when users ask about experiment results, want to check if an experiment is statistically significant, need to find experiments, or analyze metric trends."
---

# bytedcli Libra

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

Libra (DataTester) A/B 实验平台 CLI，通过 SSO 认证访问，无需额外凭证。

## When to use

- 查看实验详情、流量分配、版本配置
- 查看实验报告：指标数据、P-Value、显著性判断
- 分析指标趋势：逐日累计或分段趋势
- 搜索 / 筛选实验
- 管理实验测试用户

## Prerequisites

- 通用调用方式见 `references/invocation.md`
- 首次使用：`bytedcli auth login --session`（扫码一次，后续自动复用）

> 下面示例直接写 `bytedcli`，实际执行前缀见 `references/invocation.md`。

## Workflows

### 判断实验是否显著

这是最常见的场景：用户想知道某个实验的指标是否有统计显著的提升。

```bash
# 1. 查看实验基本信息
bytedcli libra experiment get --flight-id <flight_id>

# 2. 列出可用指标组（找到目标指标组 ID）
bytedcli libra experiment report --flight-id <flight_id>

# 3. 查看指标组报告（含 P-Value 和显著性标记）
bytedcli libra experiment report --flight-id <flight_id> --metric-group <metric_group_id>

# 4. 如需看趋势变化
bytedcli libra experiment report --flight-id <flight_id> --metric-group <metric_group_id> --trend
```

报告中 `Sig` 列按学术惯例分级：`*` p<0.05 / `**` p<0.01 / `***` p<0.001。

### 搜索并查看实验

```bash
# 列出可用 App
bytedcli libra app list

# 按名称搜索实验
bytedcli libra experiment list --app-id <app_id> --search "example-experiment"

# 按创建者 / 状态筛选（1=运行中, 2=已停止, 3=已暂停, 4=草稿）
bytedcli libra experiment list --app-id <app_id> --creator "demo.user" --status 1
```

### 管理测试用户

```bash
# 查看测试用户
bytedcli libra test-user list --flight-id <flight_id>

# 添加测试用户
bytedcli libra test-user add --flight-id <flight_id> --uid <uid>

# 删除测试用户
bytedcli libra test-user delete --flight-id <flight_id> --uid <uid>

# 指定版本（多实验组时需要）
bytedcli libra test-user add --flight-id <flight_id> --uid <uid> --version <vid>
```

## Command overview

| Command | Description |
|---------|-------------|
| `libra experiment get --flight-id <id>` | 实验详情（版本、流量、owner） |
| `libra experiment traffic --flight-id <id>` | 流量分配和版本权重 |
| `libra experiment report --flight-id <id>` | 实验报告（指标、P-Value、趋势） |
| `libra experiment list --app-id <id>` | 搜索和筛选实验 |
| `libra app list` | 列出所有可用 App |
| `libra test-user list --flight-id <id>` | 查看测试用户 |
| `libra test-user add --flight-id <id> --uid <uid>` | 添加测试用户 |
| `libra test-user delete --flight-id <id> --uid <uid>` | 删除测试用户 |

各命令的完整参数和选项见 `references/libra.md`。

## Key notes

- `--json` 是全局选项，放在子命令前：`bytedcli --json libra experiment get --flight-id <flight_id>`
- report 默认 `--merge-type total`（累计，含 P-Value），可选 `sum`（日均）或 `avg`
- report `--trend` 显示逐日趋势，`total` 为累计趋势，`avg` 为分段趋势
- SSO session 与其他 bytedcli 命令共享

## Troubleshooting

常见错误和处理方式见 `references/troubleshooting.md`。典型问题：

- **SSO session 未找到**：执行 `bytedcli auth login --session`（必须加 `--session`）
- **DataOpen session 过期**：重新 `bytedcli auth login --session`（通常 15 天过期）
- **报告数据为空**：实验数据 T+1 产出，先用 `libra experiment report --flight-id <id>` 检查可用指标组

## References

- `references/libra.md` — 各命令完整参数和选项
- `references/troubleshooting.md` — 常见错误和处理
- `references/invocation.md` — 通用调用方式和站点切换
