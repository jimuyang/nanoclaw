---
name: bytedance-settings
description: "Operate ByteDance app_settings via bytedcli: settings whitelist add/save/delete/list/detail. Use when tasks mention settings 白名单、whitelist、app_settings settings_open."
---

# Settings (bytedcli)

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

- 新增、保存、删除、查询 Settings 白名单
- 需要按 Settings OpenAPI 字段透传请求体或筛选条件
- 需要批量维护 `settings_open/v1/*` 白名单配置

## 前置条件

- 按通用调用方式执行命令（含内网 registry）：`references/invocation.md`
- 需要鉴权的命令先登录：`bytedcli auth login`

## 白名单相关命令

> 说明：OpenAPI 的请求体/查询参数会按原样透传到 `settings_open/v1/*` 接口；请按 Settings OpenAPI 的字段约定构造 JSON。

```bash
# 新增白名单
bytedcli settings whitelist add \
  --item-id "123" \
  --title "demo" \
  --whitelist "u1" --whitelist "u2"

# 删除白名单
bytedcli settings whitelist delete \
  --whitelist-id 123

# 获取白名单列表
bytedcli settings whitelist list \
  --item-id "123" --page-size 10 --page-no 0 --status 0 --type 0 --keyword ""

# 获取白名单详情
bytedcli settings whitelist detail \
  --whitelist-id 123

# 保存白名单
bytedcli settings whitelist save \
  --whitelist-id 123 \
  --code-file "./whitelist.save.py" \
  --title "demo"
```

## Notes

- 需要结构化输出加 `--json`（全局选项，放在子命令之前，如 `bytedcli --json settings whitelist list --item-id "123"`）
- `add` 支持 `--from <path>` 从 JSON 文件读取基础请求体，再由同名 CLI 参数覆盖
- `save` 需要 `--code-file <path>` 读取 Python 脚本内容

## References

- `references/settings.md`
- `references/invocation.md`
