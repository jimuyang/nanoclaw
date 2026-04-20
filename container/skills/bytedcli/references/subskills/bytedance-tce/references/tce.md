# TCE

## 站点

```bash
# 列出支持的站点
bytedcli tce list-sites
```

## 服务查询

```bash
# 收藏的服务
bytedcli tce service list --page 1 --page-size 10

# 搜索服务
bytedcli tce service search --keyword "keyword" --env "ppe_xxx" --page 1 --page-size 10

# 获取服务详情（也支持 --psm + 可选 --env）
bytedcli tce service get <service_id> --tce-site prod
bytedcli tce service get --psm example.service.api --env prod --tce-site prod

# 列出服务集群（支持 --service-id 或 --psm）
bytedcli tce cluster list --service-id <service_id> --tce-site prod --page 1 --page-size 10
bytedcli tce cluster list --psm example.service.api --env prod --tce-site prod --page 1 --page-size 10

# 列出 PPE 集群（--env ppe_* 自动推断 PPE 环境，无需显式传 --ppe）
bytedcli tce cluster list --psm example.service.api --env ppe_rd_test_env --tce-site ttp-us-limited --page-size 100
```

### PPE 环境操作流程

PPE 服务的 service ID 与 prod 不同。当 `--env` 值匹配 `ppe` 或 `ppe_*` 时，bytedcli 自动按 PPE 环境查询，无需显式传 `--ppe`。
获取到 PPE service ID 后，其他所有命令（`cluster update`、`deployment list`、`instance list` 等）直接使用 `--service-id` 即可。

```bash
# 第 1 步：用 --env ppe_* 查到 PPE 服务和集群（自动推断 PPE，假设返回 service_id=100343）
bytedcli tce cluster list --psm example.service.api --env ppe_rd_test_env --tce-site ttp-us-limited

# 第 2 步：后续命令直接用 --service-id
bytedcli tce deployment list --service-id 100343 --tce-site ttp-us-limited
bytedcli tce cluster update --cluster-id 305999 --service-id 100343 --update-info-file payload.json --tce-site ttp-us-limited --yes
bytedcli tce instance list --service-id 100343 --tce-site ttp-us-limited
```

## 集群更新

> **CRITICAL SAFETY RULES — MUST follow ALL steps in order:**
>
> 1. **ALWAYS `--dry-run` first.** Never submit a cluster update without first running `--dry-run` and showing the full request body to the user.
> 2. **ALWAYS ask the user for explicit confirmation** before running the real update (without `--dry-run`). Do NOT proceed based on prior approval or assumptions — ask every time.
> 3. **ALWAYS include ALL existing values** in `update_info`. The API uses **replace semantics** — any field you omit will be wiped. For example, if a cluster has 7 environment variables and you only send 1, the other 6 will be deleted.
> 4. **Before modifying `env_list`**, first retrieve the current environment variables (from TCE console or the cluster detail API) and include every existing variable in your payload, only changing the ones the user asked to modify.
> 5. **Never use `--yes` in the first attempt.** Let the CLI prompt for confirmation so the user has a final chance to review.

```bash
# Step 1: ALWAYS dry-run first — show the request to the user
bytedcli tce cluster update --cluster-id <cluster_id> --service-id <service_id> --update-info-file payload.json --dry-run

# Step 2: ONLY after user explicitly confirms the dry-run output, submit for real
bytedcli tce cluster update --cluster-id <cluster_id> --service-id <service_id> --update-info-file payload.json --note "description of change"

# Step 3 (optional): wait for completion
bytedcli tce cluster update --cluster-id <cluster_id> --service-id <service_id> --update-info-file payload.json --wait --note "description of change"

# 可选参数：--purpose、--delay-online、--pipeline-template、--change-single-dc、--block-delay-config
# 等待参数：--wait-timeout-sec（默认 600）、--poll-interval-sec（默认 5）
```

**update_info JSON 示例**（修改环境变量 — 注意包含全部已有变量）：
```json
{
  "runtime": {
    "env_list": [
      { "env_name": "DEPLOY_PATH", "env_value": "/opt/tiger/example_bin" },
      { "env_name": "RUNTIME_IDC_NAME", "env_value": "useast5" },
      { "env_name": "SCM_NAME", "env_value": "data.search.example_us" },
      { "env_name": "SCM_VERSION", "env_value": "2.0.3.1752" },
      { "env_name": "SEC_KV_AUTH", "env_value": "1" },
      { "env_name": "START_SCRIPT", "env_value": "bash /opt/tiger/example_bin/runs/tce_run" },
      { "env_name": "TCE_PRELOAD_SCRIPT", "env_value": "preload.sh" }
    ]
  }
}
```

> **WARNING**: `update_info` fields use **replace semantics**. If you modify `env_list`, you MUST include the cluster's complete set of environment variables. Omitted variables will be permanently deleted. Always retrieve the current cluster configuration first, then make targeted changes on top of the full list.

## 服务实例

```bash
# 推荐方式：使用 --psm + --env
bytedcli tce instance list --psm example.service.api --env prod --ordering -cpu --tce-site prod

# 兼容方式：使用 --service-id
bytedcli tce instance list --service-id <service_id> --ordering cpu --page 1 --page-size 10

# 强制刷新缓存
bytedcli tce instance list --psm example.service.api --env prod --force-update

# 获取全部实例（不分页）
bytedcli tce instance list --psm example.service.api --env prod --no-pagination
```

## Relay WebShell

```bash
# 先生成浏览器态 SSO session，再直接从 PSM/env 建连
bytedcli auth login --session
bytedcli tce webshell open --psm example.service.api --env prod --first
bytedcli tce webshell exec --session-id ws_xxx --command 'hostname; date'
bytedcli tce webshell interactive --psm example.service.api --env prod --first

# 保存输出到本地文件
bytedcli tce webshell exec --session-id ws_xxx --command-file /tmp/diag.sh --output-file /tmp/diag.out
```

## 发布工单

```bash
# 查询发布工单列表（按服务 ID + 类型筛选）
bytedcli tce deployment list --service-id <service_id> --type upgrade
bytedcli tce deployment list --psm example.service.api --env prod --type upgrade

# 按状态筛选
bytedcli tce deployment list --service-id <service_id> --status finished --page 2

# 获取发布工单详情（返回 meta + pipeline stages + runtime）
bytedcli tce deployment get <deployment_id>

# 跨站点查询工单
bytedcli tce deployment list --service-id <service_id> --tce-site boe
bytedcli tce deployment get <deployment_id> --tce-site byteintl
```

## 环境级联查询

```bash
# 查询 PSM 的环境级联信息
bytedcli tce env-cascader --psm example.service.api

# 指定分区
bytedcli tce env-cascader --psm example.service.api --partition CN

# 指定环境
bytedcli tce env-cascader --psm example.service.api --env prod

# 排除分区
bytedcli tce env-cascader --psm example.service.api --excluded-partitions SG,VA
```

## 泳道部署

```bash
# 部署泳道
bytedcli tce deploy-lane \
  --env ppe_demo \
  --standard-env online_cn \
  --psm example.service.api \
  --flow-base prod \
  --branch master

# 部署指定 SCM 版本（仅提交指定仓库，不携带完整 SCM 列表）
bytedcli tce deploy-lane \
  --env prod \
  --standard-env boe \
  --psm example.service.api \
  --flow-base boe \
  --scm-repo-name example/service/api \
  --scm-repo-version 1.0.0.8 \
  --action upgrade

# 创建时注入自定义环境变量（逗号分隔 key=value）
bytedcli tce deploy-lane \
  --env boe_demo \
  --standard-env boe \
  --psm example.service.api \
  --action create \
  --cluster-names default \
  --env-vars "scmVersion=1.0.0.100"

# 升级时设置自定义环境变量
bytedcli env service upgrade-tce \
  --psm example.service.api \
  --env boe_demo \
  --standard-env boe \
  --cluster-id 12345 \
  --env-vars "scmVersion=1.0.0.100"
```

`--env-vars` 支持逗号分隔的多个键值对，如 `--env-vars "key1=val1,key2=val2"`。值会合并到集群的 `new_env_vars` 中，不会覆盖未指定的已有环境变量。

## 跨站点示例

```bash
bytedcli tce service search --tce-site boe --keyword "my-service"
bytedcli tce service search --tce-site byteintl --keyword "my-service"
bytedcli tce service search --tce-site ttp-us-limited --keyword "my-service"
bytedcli tce service search --tce-site ttp-eu --keyword "my-service"
```

## Notes

- 站点别名：`cn=prod`、`i18n=byteintl`、`tx-ttp=ttp-us-limited`、`eu-ttp=ttp-eu`
- `cluster update` 的 `--update-info-file` JSON 为替换语义；修改 `env_list` 等字段时必须包含全部值，否则覆盖已有配置；`tce cluster edit` 为隐藏别名
- `service get`、`cluster list`、`deployment list` 都支持 `--psm`；如果同一 PSM 在多个 env 下都有服务，可加 `--env` 做唯一定位
- `instance list` 推荐使用 `--psm + --env`；兼容方式也支持 `--service-id`
- `--ordering` 可选值：`cpu/-cpu/mem/-mem/idc/-idc/createtime/-createtime/podstatus/-podstatus`；`-` 前缀表示倒序，不带 `-` 表示升序
- `tce webshell` 提供 `open/exec/close/shell` 四个子命令；其中 `open` 先基于 `--psm --env` 建立并持久化会话，`exec` 通过 `--session-id` 执行命令，`close` 删除本地会话，`shell` 用于完整交互态；执行前需要先通过 `auth login --session` 准备本地浏览器态 SSO session
- `tce webshell exec` 每次会重新建立 websocket，因此不会保留上一次命令的 cwd / export / alias；如果需要完整交互态，仍然使用 `tce webshell interactive`
