---
name: bytedance-scm
description: "Operate SCM via bytedcli: list starred repos, search repos, create repos, list versions, trigger builds, and fetch build logs. Use when tasks mention SCM repositories."
---

# bytedcli SCM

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

- 仓库检索、创建、版本列表、触发构建
- 拉取构建日志

## 前置条件

- 使用通用调用方式：`references/invocation.md`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Quick start

Commands are grouped under `scm repo`. Old flat names (e.g. `scm list-starred-repo`, `scm search-repo`, `scm build-repo`, `scm get-build-log`, `scm list-repo-version`) still work as hidden aliases.

```bash
bytedcli scm repo list --page 1 --size 10
bytedcli scm repo search "example-org/example-repo"
bytedcli scm repo create --name "example-org/example-repo"
bytedcli scm repo version list "example-org/example-repo" --branch master --type online --status build_ok
bytedcli scm repo build "example-org/example-repo" --branch master --type test -e '{"DEMO_KEY":"VALUE"}' -m "trigger build reason"
bytedcli scm repo build-log "example-org/example-repo" "1.0.0.1686" --step building
```

## Notes

- 需要结构化输出加 `--json`（全局选项，放在子命令之前，如 `bytedcli --json scm repo list ...`）

## References

- `references/scm.md`
