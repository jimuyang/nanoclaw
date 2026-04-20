---
name: bytedance-bits
description: "Operate BITS DevOps platform via bytedcli: create/update dev tasks, run pipelines, manage merge requests, trigger component upgrades, update lanes, bind branches, and manage releases."
---

# bytedcli BITS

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

- 创建研发任务（支持多项目多分支）
- 查询和推进客户端 BITS MR 流程
- 触发客户端组件升级、查询升级历史
- 运行自测流水线
- 更新泳道配置
- 绑定代码分支
- 查询发布工作流
- 创建发布工单

## 前置条件

- 使用通用调用方式：`references/invocation.md`
- 大部分 `bits mr` / `bits component` 能力依赖 `CLIENT_BITS_TOKEN`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

### Token 获取与设置

- 如果缺少 `CLIENT_BITS_TOKEN`，先到 [Bits OpenAPI 权限申请页](https://bits.bytedance.net/open/open_api/permission) 申请并获取 token
- 推荐先用环境变量注入：

```bash
export CLIENT_BITS_TOKEN="your-token"
```

- 也可以写到项目级配置文件 `.bits_client_config.json`：

```json
{
  "token": "your-token"
}
```

- `bits component upgrade` 这类命令也支持用命令参数显式覆盖 token；但默认还是优先复用环境变量或配置文件

## Quick start

### 创建研发任务

```bash
# 方式1: 使用 --services（向后兼容，单分支）
bytedcli bits develop create \
  --title "修复登录问题" \
  --services example.service.api \
  --lane test \
  --scm-mode branch \
  --scm-branch fix/login \
  --from-dev-id 12345 \
  --qa "qa@bytedance.com" \
  --meego "https://example.com/issues/123" \
  --var "custom_var_key=自定义变量" \
  --developer "dev@bytedance.com" \
  --dry-run

# 方式2: 使用 --change（多项目多分支）
bytedcli bits develop create \
  --title "分享按钮修复" \
  --change "service=DemoOrg|demo/web-app,branch=fix/share-button" \
  --change "service=DemoOrg|demo/admin-app,branch=fix/share-align" \
  --lane test \
  --from-dev-id 12345 \
  --qa "qa@bytedance.com" \
  --meego "https://example.com/issues/123" \
  --var "custom_var_key=自定义变量" \
  --developer "dev@bytedance.com" \
  --dry-run

# 方式3: 指定项目类型（使用 --service-type 自动解析 projectUniqueId）
bytedcli bits develop create \
  --title "Web 项目修复" \
  --services "demo/web-app,demo/admin-app" \
  --service-type PROJECT_TYPE_WEB \
  --lane test \
  --space-id 12345 \
  --dry-run
```

### 运行自测流水线

```bash
bytedcli bits develop quick-run \
  --dev-id 123456 \
  --stage DevDevelopStage \
  --task DevDevelopStageSelfTestTask \
  --control-planes CONTROL_PLANE_CN \
  --wait \
  --wait-timeout-sec 600
```

### MR 相关

```bash
bytedcli --json bits mr create \
  --source-branch <source-branch> \
  --target-branch <target-branch> \
  --title <title> \
  --description <description> \
  --type optimize
bytedcli --json bits mr search --state opened
bytedcli --json bits mr mine --author <user>
bytedcli --json bits mr status --mr-id <mr-id>
bytedcli --json bits mr review-status --mr-id <mr-id>
bytedcli --json bits mr qa-status --mr-id <mr-id>
bytedcli --json bits mr approve --mr-id <mr-id>
bytedcli --json bits mr disapprove --mr-id <mr-id>
bytedcli --json bits mr remind-review --mr-id <mr-id>
bytedcli --json bits mr remind-qa --mr-id <mr-id>
```

### Component 相关

```bash
bytedcli --json bits component upgrade --payload-file payload.json
bytedcli --json bits component upgrade-history --repo-id <repo-id> --version <version>
```

### 更新泳道

```bash
bytedcli bits develop update-lane \
  --dev-id 123456 \
  --lane new_lane \
  --idcs lf,lq \
  --dry-run
```

### 更新 develop 任务

```bash
# 注意：传入 --change 时，会按 --change 列表重置关联项目（未包含的项目会被移除）
bytedcli bits develop update \
  --dev-id 123456 \
  --lane ppe_test \
  --name "demo develop title" \
  --change "service=example.service.api,branch=codex/demo" \
  --change "service=example.service.worker,branch=codex/worker" \
  --dry-run
```

### 绑定分支

```bash
bytedcli bits develop bind-branch \
  --dev-id 123456 \
  --branch codex/feature \
  --git-repo stone/coze-coding \
  --services example.service.api \
  --dry-run
```

### 绑定开发单到发布单
```bash
bytedcli bits develop bind-release \
  --dev-ids 2143012,2143013 \
  --release-ticket-id 1130150230274 \
  --dry-run
```


### 发布相关

```bash
# 查询发布工作流
bytedcli bits release list-workflows \
  --workspace-id 150900021762 \
  --keyword "快速发布"

# 获取发布表单 schema
bytedcli bits release form-schema \
  --workspace-id 150900021762 \
  --workflow-id 162749140482

# 创建发布工单
bytedcli bits release create-ticket \
  --workspace-id 150900021762 \
  --workflow-id 162749140482 \
  --name "v1.0.0 发布" \
  --release-approvers "demo.user,bob" \
  --projects-json '[...]'
```

## Notes

- 需要结构化输出加 `--json`
- `--change` 格式：`service=<PSM>,branch=<sourceBranch>[,target=<targetBranch>]`
- `--var` 可重复，格式：`name=value`
- `--env-setting-map-json` 用于覆盖创建接口的 `envSettingMap` 参数
- `--dry-run` 只打印 payload 不实际创建
- `mr create` 用于基于 source/target branch 创建客户端 BITS MR；至少需要 `source-branch`、`target-branch`、`title`
- `mr create --type` 支持 `feature | bug | optimize | merge | lab | package | patch | slardar`，默认 `optimize`
- 如果仓库上下文无法自动推断，还需要补 `--group-name` 或 `--project-id`
- `mr status` 是客户端 BITS MR 的主入口；更稳定的程序化消费优先加 `--json`
- `mr search` 适合按状态、作者、reviewer、source/target branch、mr_type 做列表筛选；`mr mine` 是带 author 过滤的快捷入口
- `mr status` 用来看整体状态、review 摘要和 pipeline 信息；`mr review-status` 聚焦 Review；`mr qa-status` 聚焦 QA
- `mr approve` / `mr disapprove` 用于审批动作；`mr remind-review` / `mr remind-qa` 用于催办动作
- `mr review-status`、`mr approve`、`mr disapprove`、`mr remind-review`、`mr qa-status`、`mr remind-qa` 都支持两种定位方式：
  - `--mr-id`
  - `--project-id + --iid`
- 需要按客户端 Bits 维度做程序化查询时，优先使用 `bits mr ... --json`，不要自行拼装内部接口
- 如果命令报 token 缺失或鉴权失败，优先检查 `CLIENT_BITS_TOKEN` 是否已设置且权限已开通
- `component upgrade` 是客户端组件升级正式入口；payload 应符合正式 OpenAPI `req_schema`
- `component upgrade-history` 是唯一保留的组件升级查询命令
- `--service-type` 支持：`PROJECT_TYPE_WEB`、`PROJECT_TYPE_TCE`、`PROJECT_TYPE_FAAS`、`PROJECT_TYPE_HYBRID`、`PROJECT_TYPE_CRONJOB`、`PROJECT_TYPE_CUSTOM`；传入后会按对应项目类型自动解析 `projectUniqueId`

## References

- `references/invocation.md`
