# 认证/SSO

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
```

`auth login --session` 会优先复用本地已有且仍有效的 SSO browser session；只有本地 session 不可用时才会要求重新扫码。
对 agent/脚本，优先使用 `--json auth login --begin` + `--json auth login --complete <token>`，避免阻塞等待人工扫码。
