---
name: bytedance-auth
description: "Operate bytedcli SSO authentication. Use when user asks to login/logout, check auth status, or fetch user info for ByteDance internal APIs."
---

# bytedcli 认证/SSO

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

- 登录/登出
- 查看登录状态或用户信息
- 获取 SSO/Bytecloud token

## 前置条件

- 使用通用调用方式：`references/invocation.md`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Quick start

```bash
bytedcli auth login
bytedcli auth login --session
bytedcli --json auth login --begin
bytedcli --json auth login --begin --session
bytedcli --json auth login --complete <token>
bytedcli auth login --no-terminal-qr
bytedcli auth login --qr-image
bytedcli --json auth login
bytedcli auth status
bytedcli auth userinfo
bytedcli auth logout
bytedcli auth get-sso-token
bytedcli auth get-bytecloud-jwt-token
bytedcli auth get-codebase-jwt-token
```

## Notes

- 未登录会提示 `Not authenticated`
- 需要结构化输出加 `--json`（全局选项，放在子命令之前，如 `bytedcli --json auth status`）
- `auth login` 默认会显示终端二维码
- `auth login --session` 会优先复用本地已有且仍有效的浏览器态 SSO session；若不存在或已失效，再回落到二维码授权，并把新的 session cookies 保存到本地，供 `tce webshell` 等依赖网页登录态的能力复用
- 对 agent/脚本，优先使用 `--json auth login --begin` 启动非阻塞登录，再用 `--json auth login --complete <token>` 轮询完成；`--complete` 未授权时会返回 pending 并立即退出
- `--json auth login --begin --session` 适用于 browser session 场景；它不会像阻塞式 `auth login --session` 一样继续等待并自动补完整个 device flow
- `auth login --no-terminal-qr` 会关闭终端二维码，并在未显式传入 `--qr-image` 时自动生成临时 PNG 路径
- `auth login --qr-image [path]` 可额外把二维码保存为 PNG；省略 path 时会自动写入系统临时目录，适合异步扫码登录流程
- `--json auth login` 会自动关闭终端二维码，并默认生成临时二维码图片，便于 agent/脚本消费 `qr_image_ready`
- **认证隔离按 SSO 环境生效（不是按 site 全隔离）**：`i18n-tt` 使用 TikTok SSO（`sso.tiktok-intl.com`），与 `prod` / `i18n-bd` / `boei18n`（ByteDance SSO，`sso.bytedance.com`）登录态隔离；`boe`（`test-sso.bytedance.net`）也独立
- `prod`、`i18n-bd`、`boei18n` 通常共享 ByteDance SSO 登录态；`i18n-tt` 需要单独登录
- 若本地 SSO / JWT override 不可用，`auth get-bytecloud-jwt-token` 会按 `BYTEDCLI_USER_CLOUD_JWT -> AIME_USER_CLOUD_JWT` 自动回退读取环境变量
- 操作目标站点前，先检查该站点认证状态；若 i18n-tt 未认证则先登录：

```bash
# 检查 i18n-tt 站点认证状态
BYTEDCLI_CLOUD_SITE=i18n-tt bytedcli auth status

# 登录 i18n-tt 站点
BYTEDCLI_CLOUD_SITE=i18n-tt bytedcli auth login

# 例如检查 i18n-bd 站点（通常可复用 prod 登录态）
BYTEDCLI_CLOUD_SITE=i18n-bd bytedcli auth status
```

## References

- `references/auth.md`
