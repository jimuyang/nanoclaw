---
name: bytedance-goofy-deploy
description: "Operate Goofy Deploy and Goofy Preview via bytedcli: use `goofy deploy` to list projects, view deployments, deploy new versions, and rollback; use `goofy preview` to create quick previews from local build output. Use when tasks mention Goofy Deploy, Goofy Preview, quick preview, local web deployment, or frontend deployments."
---

# bytedcli Goofy Deploy / Preview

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

- Web 应用部署
- 前端项目部署
- 本地构建目录 quick preview
- 查看部署历史
- 查看项目/团队信息
- 触发新版本部署或回滚

## 前置条件

- 使用通用调用方式：`references/invocation.md`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Quick start

```bash
# 列出支持的站点
bytedcli goofy deploy list-sites

# 获取团队信息
bytedcli goofy deploy get-team --team-id 4317 --site cn

# 列出团队下的项目
bytedcli goofy deploy list-projects --team-id 4317 --site cn

# 获取项目详情
bytedcli goofy deploy get-project --app-id 131716 --site cn

# 列出项目的部署区域
bytedcli goofy deploy list-regions --app-id 131716 --site cn

# 列出项目的部署通道
bytedcli goofy deploy list-channels --app-id 131716 --site cn

# 列出部署历史
bytedcli goofy deploy list-deployments --app-id 131716 --site cn

# 获取部署详情
bytedcli goofy deploy get-deployment --deploy-id 24913395 --site cn

# 部署新版本（需要 branch + commit）
bytedcli goofy deploy deploy-new --channel-id 3520795 --git-branch main --commit-hash abc123def --site cn

# 部署已有版本（回滚）
bytedcli goofy deploy deploy-version --channel-id 3520795 --scm-version 1.0.0.47 --site cn

# 创建部署通道（需要 region-id）
bytedcli goofy deploy create-channel --region-id 224335 --name test2 --env-name ppe_test2 --site cn

# 本地目录 quick preview
bytedcli goofy preview deploy . --alias demo-preview
bytedcli goofy preview list --page 1 --page-size 20
```

## Notes

- 需要结构化输出加 `--json`（全局选项，放在子命令之前，如 `bytedcli --json goofy deploy list-sites`）
- Goofy Deploy 站点选择用 `--site`（`cn|boe|us-ttp`），默认 `cn`
- `us-ttp` 请求走 `cloud.tiktok-us.net`，JWT 获取走 `cloud-ttp-us.bytedance.net`
- 主入口：`goofy deploy *` / `goofy preview *`
- 可用别名：`goofy-deploy *`、`gd *`
- `goofy preview *` 只有一个环境，无需区分 `cn` / `boe`
- `goofy preview *` 适合本地目录直传；会自动识别 `dist` / `build` / `out`、静态站点目录、静态 Next.js 输出和带 `deploy.yml` 的目录
- 创建 channel 需要 region-id：先用 `list-regions --app-id <app_id>` 获取 Region ID
- 版本部署流程：先获取 channel-id，再使用 `deploy-new` 或 `deploy-version`

## Deployment Workflow

### Quick Preview

1. 本地完成构建（如 `npm run build`）
2. 直接部署构建目录或项目根目录：
   - `goofy preview deploy . --alias <alias>`
   - `goofy preview deploy dist --alias <alias> --override`
3. 查看 / 删除 preview：
   - `goofy preview list`
   - `goofy preview remove --preview-id <id>`

### Goofy Deploy Channel Deployment

1. 获取项目 ID（已知或通过 `list-projects` 查询）
2. 列出区域：`list-regions --app-id <app_id>`
3. 按需创建通道：`create-channel --region-id <region_id> --name <name> --env-name <env_name>`
4. 列出通道：`list-channels --app-id <app_id>`
5. 选择通道 ID
6. 部署：
   - 新版本：`deploy-new --channel-id <id> --git-branch <branch> --commit-hash <hash>`
   - 已有版本：`deploy-version --channel-id <id> --scm-version <version>`

## References

- `references/goofy-deploy.md`
