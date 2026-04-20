# SCM

```bash
bytedcli scm repo list --page 1 --size 10
bytedcli scm repo search "byteapi/command/bytedcli"
bytedcli scm repo version list "byteapi/command/bytedcli" --branch master --type online --status build_ok
bytedcli scm repo version list --repo-id 533180 --branch master --type online
bytedcli scm repo build "byteapi/command/bytedcli" --branch master --type test -e '{"CUSTOM_KEY":"VALUE"}' -m "trigger build reason"
bytedcli scm repo build --repo-id 533180 --branch master --type offline
bytedcli scm repo build-log "byteapi/command/bytedcli" "1.0.0.1686" --step building
bytedcli scm repo build-log "byteapi/command/bytedcli" "1.0.0.1686" --status failed
bytedcli scm repo build-log --repo-id 533180 "1.0.0.1686" --step building
```
