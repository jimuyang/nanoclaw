---
name: bytedance-codecov
description: "Operate ByteDance codecov via bytedcli: create tags, set report intervals, create coverage reports. Use when tasks mention codecov, 代码覆盖率, 覆盖率标签, 覆盖率报告. "
---

# Codecov (bytedcli)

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

- Create coverage tags for services
- Set custom coverage report upload intervals
- Create full coverage reports

## 前置条件

- 使用通用调用方式：`references/invocation.md`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## 常用命令

```bash
# Create a coverage tag
# --service format: psm[:env[:ip]], comma-separated for multiple services
bytedcli codecov create-tag \
  --tag "test-tag" --service "toutiao.bet.test3:prod" --expire 10

# Set coverage report interval
# interval in seconds (min 5s), expire in minutes
bytedcli codecov set-interval \
  --interval 60 --service "toutiao.bet.test3:prod" --expire 30

# Create a full coverage report
# --os-type: server, android, ios, javascript, server-cpp, python
# Either --psm or --project-id is required
# Returns a bytest_url which is the incremental code coverage report URL
bytedcli codecov create-report \
  --os-type "server" --psm "a.b.c" --base-commit "0c9078c" \
  --branch-name "test_cov" --author-id "user.name"
```

## 覆盖率报告说明

`create-report` 返回的 `data.bytest_url` 是增量代码覆盖率报告的访问地址，格式如：
```
https://bytest.bytedance.net/next/projects/{app_id}/coverage/full?env=&osType={os_type}&psm={psm}&tag=&from=...&to=...
```

## Notes

- 需要结构化输出加 `--json`（全局选项，放在子命令之前，如 `bytedcli --json codecov create-tag`）
- `create-tag` 和 `set-interval` 使用 srvcov.byted.org API
- `create-report` 使用 coverage-server.bytedance.net API

## References

- `references/codecov.md`
- `references/invocation.md`
- `references/troubleshooting.md`
