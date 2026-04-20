# Cache

```bash
# 服务列表
bytedcli cache list-starred-service --page 1 --page-size 20
bytedcli cache search-service --keyword "cache.demo" --page 1 --page-size 20
bytedcli cache get-service --psm "cache.demo"

# Redis 命令
bytedcli cache execute-command --psm "cache.demo" --command "GET" --args "key"

# 慢查询 / 大热 Key
bytedcli cache slow-log --psm "cache.demo"
bytedcli cache list-big-keys --psm "cache.demo" --date "2026-02-05" --begin "00:00:00" --end "23:59:59"

# 工单
bytedcli cache list-my-tickets --psm "cache.demo"
bytedcli cache list-service-tickets --psm "cache.demo" --page 1 --page-size 20

# 海外 SG（--site i18n-tt）
bytedcli --site i18n-tt cache list-starred-service

# 海外 US TTP
bytedcli --site i18n-tt cache list-starred-service --cache-site ttp-us-limited

# 海外 EU TTP
bytedcli --site i18n-tt cache search-service --keyword "cache.demo" --page 1 --page-size 20 --cache-site ttp-eu
bytedcli --site i18n-tt cache execute-command --psm "cache.demo" --command "GET" --args "key" --cache-site ttp-eu
```
