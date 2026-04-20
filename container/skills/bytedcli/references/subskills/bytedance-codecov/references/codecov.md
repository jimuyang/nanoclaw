# Codecov 命令详解

## create-tag

创建覆盖率标签，用于标识服务实例。

```bash
bytedcli codecov create-tag \
  --tag "test-tag" \
  --service "toutiao.bet.test3:prod" \
  --expire 10
```

参数说明：
- `--tag`：标签名称（必填）
- `--service`：服务条目，格式 `psm[:env[:ip]]`，多个用逗号分隔（必填）
- `--expire`：过期时间，单位分钟，默认 10，最长 2880（可选）

## set-interval

设置覆盖率上报时间间隔。

```bash
bytedcli codecov set-interval \
  --interval 60 \
  --service "toutiao.bet.test3:prod" \
  --expire 30
```

参数说明：
- `--interval`：上报间隔，单位秒，最小 5s（必填）
- `--service`：服务条目，格式 `psm[:env[:ip]]`（必填）
- `--expire`：配置生效时长，单位分钟，默认 30，最大 180（可选）

## create-report

创建全量覆盖率报告。

```bash
bytedcli codecov create-report \
  --os-type "server" \
  --psm "a.b.c" \
  --base-commit "0c9078c" \
  --branch-name "test_cov" \
  --author-id "user.name"
```

参数说明：
- `--os-type`：系统类型，必填，可选 `server`, `android`, `ios`, `javascript`, `server-cpp`, `python`
- `--base-commit`：基础 commit ID，必填，长度 7 位
- `--psm`：PSM（与 `--project-id` 二选一）
- `--project-id`：项目 ID（与 `--psm` 二选一）
- `--app-id`：应用 ID（可选）
- `--branch-name`：分支名（可选）
- `--env`：环境（可选）
- `--tag`：覆盖率标签（可选）
- `--commit-list`：commit 列表，逗号分隔（可选）
- `--author-id`：作者 ID（可选）
- `--package-name`：包名（可选）
- `--if-send-robot`：是否发送机器人通知（可选）
- `--robot-person-list`：发送人列表，逗号分隔（可选）
- `--robot-chat-list`：群聊列表，逗号分隔（可选）
- `--uuid`：客户端包 UUID（可选）

返回的 `data.bytest_url` 是增量代码覆盖率报告的访问地址。
