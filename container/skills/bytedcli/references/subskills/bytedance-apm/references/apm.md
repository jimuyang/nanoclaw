# APM

```bash
# 服务预览
bytedcli apm service preview --psm "psm.name" --service-type redis

# QPS
bytedcli apm redis qps --psm "cache.demo.redis"
bytedcli apm redis traffic --psm "cache.demo.redis"
bytedcli apm service qps --psm "example.service.api"
bytedcli apm service qps --psm "example.service.api" --metric "service.request.server.throughput.total"
bytedcli apm service downstream-qps --psm "example.service.api"
bytedcli apm service downstream-qps --psm "example.service.api" --metric "service.request.downstream.throughput.total"

# Redis 监控
bytedcli apm redis overview --psm "cache.demo.redis"
bytedcli apm redis client --psm "cache.demo.redis"
bytedcli apm redis server --psm "cache.demo.redis"
bytedcli apm redis proxy --psm "cache.demo.redis"

# 运行时 / 中间件
bytedcli apm service preview --psm "psm.name" --service-type runtime
bytedcli apm service preview --psm "psm.name" --service-type tlb
bytedcli apm service preview --psm "psm.name" --service-type tcc
bytedcli apm service preview --psm "psm.name" --service-type mysql
bytedcli apm service preview --psm "psm.name" --service-type agw_sidecar
```
