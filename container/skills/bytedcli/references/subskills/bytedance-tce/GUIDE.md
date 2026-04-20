---
name: bytedance-tce
description: "Operate TCE via bytedcli: list/search/get services, list/update clusters, list/search instances, list/get/cancel deployments, env cascader, deploy lane. Use when tasks mention TCE services, clusters, deployments or environment queries."
---

# bytedcli TCE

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

- 服务列表/搜索/详情
- 集群信息查询/集群更新
- 实例列表/搜索
- 发布工单查询（列表/详情/取消）
- 环境级联查询
- 泳道部署

## 前置条件

- 使用通用调用方式：`references/invocation.md`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Quick start

Commands are grouped under `tce service`, `tce cluster`, `tce instance`, and `tce deployment`. Old flat names (e.g. `tce list-starred-service`, `tce search-service`, `tce get-service`, `tce list-service-clusters`, `tce list-instance`, `tce list-deployment`, `tce get-deployment`) still work as hidden aliases.

```bash
# 列出支持的站点
bytedcli tce list-sites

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

# 更新集群（通过 JSON 文件提交 update_info）
bytedcli tce cluster update --cluster-id <cluster_id> --service-id <service_id> --update-info-file payload.json --yes
bytedcli tce cluster update --cluster-id <cluster_id> --service-id <service_id> --update-info-file payload.json --dry-run
bytedcli tce cluster update --cluster-id <cluster_id> --service-id <service_id> --update-info-file payload.json --wait --note "demo update"

# 列出服务实例（推荐使用 --psm + --env）
bytedcli tce instance list --psm example.service.api --env prod --ordering -cpu --tce-site prod

# 搜索服务实例（兼容方式：使用 service_id）
bytedcli tce instance search --service-id <service_id> --ordering cpu --tce-site prod --page 1 --page-size 10

# 直接复用本地浏览器态 SSO session，自动从 PSM/env 建立 webshell 会话
bytedcli auth login --session
bytedcli tce webshell open --psm example.service.api --env prod --first
bytedcli tce webshell exec --session-id ws_demo --command 'hostname; date'
bytedcli tce webshell interactive --psm example.service.api --env prod --first
```

## 发布工单

```bash
# 查询发布工单列表
bytedcli tce deployment list --service-id <service_id> --type upgrade
bytedcli tce deployment list --psm example.service.api --env prod --type upgrade

# 查询发布工单详情
bytedcli tce deployment get <deployment_id>

# 取消发布工单
bytedcli tce deployment cancel <deployment_id>

# 跨站点查询
bytedcli tce deployment list --service-id <service_id> --tce-site boe
bytedcli tce deployment get <deployment_id> --tce-site byteintl
```

## 环境级联查询

```bash
# 查询 PSM 的环境级联信息（partition -> env -> lane）
bytedcli tce env-cascader --psm example.service.api

# 指定分区
bytedcli tce env-cascader --psm example.service.api --partition CN

# 指定环境
bytedcli tce env-cascader --psm example.service.api --env prod
```

## 泳道部署

```bash
# 部署泳道（需要指定 env、standard-env、psm、flow-base、branch）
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
```

## 环境变量注入（upgrade-tce）

```bash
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

- 需要结构化输出加 `--json`（全局选项，放在子命令之前，如 `bytedcli --json tce instance list --psm example.service.api --env prod ...`）
- Flag renames: `--page-num` is now `--page`; old name still works as a hidden alias
- 站点选择用 `--tce-site`（`prod|boe|boei18n|byteintl|ttp-us-limited|ttp-eu`），不传则默认跟随 `BYTEDCLI_CLOUD_SITE`
- 常用别名：`cn=prod`、`i18n=byteintl`、`tx-ttp=ttp-us-limited`、`eu-ttp=ttp-eu`
- **`cluster update` 安全规则（MUST follow）**：(1) ALWAYS 先 `--dry-run` 并展示完整请求给用户；(2) ALWAYS 等用户明确确认后才执行真正提交；(3) `update_info` 为替换语义——修改 `env_list` 时 MUST 包含全部已有环境变量，否则遗漏的变量会被永久删除；(4) 首次提交不要用 `--yes`，让 CLI 弹确认。详见 `references/tce.md` 中的 CRITICAL SAFETY RULES
- `service get`、`cluster list`、`deployment list` 都支持 `--psm`；如果同一 PSM 在多个 env 下都有服务，可加 `--env` 做唯一定位
- **PPE 环境**：当 `--env` 值匹配 `ppe` 或 `ppe_*` 时，bytedcli 自动按 PPE 环境查询，无需显式传 `--ppe`。拿到 PPE service ID 后，`deployment list`、`cluster update`、`instance list` 等命令直接用 `--service-id`
- `instance list` 推荐使用 `--psm + --env` 组合；兼容方式也支持 `--service-id`
- `instance list --ordering` 支持 `cpu/mem/idc/createtime/podstatus`，带 `-` 前缀表示倒序
- `tce webshell` 适合在 `instance list` / `deployment get` 已经定位到目标 pod 之后做补充排障；agent 优先使用 `auth login --session` + `tce webshell open/exec/close`，人用交互场景再使用 `tce webshell interactive --psm --env`

## References

- `references/tce.md`
