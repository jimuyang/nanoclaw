---
name: byte-logid
version: 1.0.0
description: "字节内部日志查询与分析：通过 logid 调用 logservice 拉取日志详情，分析异常报错，搜索飞书知识库给出修复建议。触发词：查日志 / logid / 日志分析 / logservice / byte-logid"
---

# byte-logid

通过 logid 查询字节内部 logservice，分析日志报错，结合飞书知识库给出修复建议。

依赖 `byte-auth` skill 提供 JWT 鉴权。

## Shortcuts

| Shortcut | 说明 |
|----------|------|
| `+query <logid>` | 查询日志，输出关键信息摘要（错误、耗时、调用链路） |
| `+analyze <logid>` | 在 +query 基础上，进一步分析根因 + 搜知识库 + 给修复建议 |

---

## +query：查询并输出关键信息

### 步骤 1：获取 JWT

```bash
byteauth jwt --region cn
```

若返回 `unauthorized`，提示用户执行 `byte-auth +login`，停止。

### 步骤 2：调用 logservice

```bash
JWT="<上一步的输出>"
LOGID="<用户提供的 logid>"

curl -s -X POST "https://logservice.byted.org/streamlog/platform/microservice/v1/query/trace" \
  -H "Content-Type: application/json" \
  -H "X-Jwt-Token: $JWT" \
  -d "{\"logid\":\"$LOGID\",\"scan_span_in_min\":10,\"vregion\":\"China-North\"}"
```

若状态码非 200 或 body 包含 error，逐字引用原文后再分析原因。

### 步骤 3：提取并输出关键信息摘要

从响应中提取并按以下格式输出，**错误信息优先展示**：

```
## 日志摘要

**服务（PSM）**：xxx
**请求接口**：xxx
**环境**：xxx（prod / ppe / staging）
**时间**：xxx

### 错误 / 警告
- [Error] psm=xxx  msg=xxx  err=xxx
- [Warn]  psm=xxx  msg=xxx

### 耗时
- 总耗时：xx ms（从 start_read_request_time 到 all_time）
- 关键节点耗时：（如有 sd cost、proxy_delay 等字段）

### 调用链路
- traceid: xxx
- 调用路径：客户端 → asgw → psm1 → psm2（从日志中的 psm 顺序还原）
```

若无 Error/Warn，说明"日志中无异常，请求正常完成"。

---

## +analyze：关键信息 + 根因分析 + 修复建议

先执行 `+query` 输出关键信息摘要，再继续以下步骤。

### 步骤 4：分析根因

根据错误信息判断：
- 错误类型（鉴权失败、超时、panic、依赖服务不可用、配置错误等）
- 出错位置（哪一层、哪个服务）
- 可能的触发原因

### 步骤 5：搜索飞书知识库

针对错误关键词搜索（使用 `lark-doc` skill 的 `docs +search`）：
- 错误码 / 错误信息片段
- 服务名 + "排查" / "问题"

### 步骤 6：给出修复建议

```
## 根因判断

xxx

## 修复建议

1. xxx
2. xxx

## 参考文档

- [文档标题](链接)
```

---

## 错误处理

| 错误 | 原因 | 处理 |
|------|------|------|
| `unauthorized` | JWT 过期或无效 | 提示执行 `byte-auth +login` |
| HTTP 403 | 无权限访问该日志 | 提示确认 logid 正确，或检查账号权限 |
| HTTP 404 | logid 不存在或已过期 | 提示确认 logid，`scan_span_in_min` 默认 10 分钟，可尝试加大 |
| 响应为空 / `hits: []` | 该时间窗口内无日志 | 提示加大 `scan_span_in_min`（如改为 30 或 60） |

---

## 使用示例

```
用户：byte-logid +analyze 02321234567890123456
→ 获取 JWT
→ 调用 logservice 查询
→ 分析：发现 RPC timeout，服务 user.service.thrift
→ 搜索知识库：找到《user-service 超时排查指南》
→ 输出修复建议
```
