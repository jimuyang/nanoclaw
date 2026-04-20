# Test Plan

## 获取测试计划

```bash
# 获取测试计划脑图 + LeafInfo，解析后保存 Markdown 到 .testcase/
bytedcli test-plan get-mind \
  --test-plan-id 13365830 \
  --space-id 1500026370

# 指定 projectId（避免额外查询）
bytedcli test-plan get-mind \
  --test-plan-id 13365830 \
  --space-id 1500026370 \
  --project-id 2020093641

# 仅获取 LeafInfo，不返回脑图
bytedcli test-plan get-mind \
  --test-plan-id 13365830 \
  --space-id 1500026370 \
  --ignore-case-mind

# 指定输出目录
bytedcli test-plan get-mind \
  --test-plan-id 13365830 \
  --space-id 1500026370 \
  --output-dir ./my-testcases

# JSON 输出（不保存文件，直接返回 API 数据）
bytedcli --json test-plan get-mind \
  --test-plan-id 13365830 \
  --space-id 1500026370
```

## 查询 projectId

```bash
# 通过 spaceId 查询 projectId
bytedcli test-plan get-project --space-id 1500026370

# JSON 输出
bytedcli --json test-plan get-project --space-id 1500026370
```

## URL 参数提取

常见 URL：`https://bits.bytedance.net/devops/{spaceId}/quality/plan/scenarios/planDetail/{planId}/manualTask/{testPlanId}`

| 参数 | URL 位置 | 示例 |
|------|---------|------|
| `spaceId` | `/devops/{spaceId}/quality/...` | `1500026370` |
| `testPlanId` | `manualTask/{id}` 或 `testPlan/.../{id}` | `13365830` |
| `projectId` | query `devops_space_old_id` 或 `projectId` | `2020093641`（常缺失） |

注意：`manualTask/{id}` 才是 TestPlanId，不是 `planDetail/{id}`。

## Notes

- `--project-id` 可选；缺省时自动通过 `--space-id` 查询
- `--ignore-case-mind` 不返回脑图但仍返回 LeafInfo
- `--output-dir` 默认 `.testcase`
- `--json` 模式下直接返回 API 原始数据，不保存文件
