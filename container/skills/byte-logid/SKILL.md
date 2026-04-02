---
name: byte-logid
version: 1.0.0
description: "字节内部日志查询与分析：通过 logid 调用 logservice 拉取日志详情，分析异常报错，搜索飞书知识库给出修复建议。触发词：查日志 / logid / 日志分析 / logservice / byte-logid"
---

# byte-logid

通过 logid 查询字节内部 logservice，分析日志报错，结合飞书知识库给出修复建议。

依赖 `byte-auth` skill 提供 JWT 鉴权。

## 输出格式

所有输出**先组装 Markdown 字符串**，最终统一封装为飞书卡片 JSON 输出：

```
{"msg_type": "interactive", "content": {"schema": "2.0", "body": {"elements": [{"tag": "markdown", "content": "<markdown内容>"}]}}}
```

该 JSON 作为完整回复输出，nanoclaw 会自动发送为飞书卡片（支持完整 Markdown 渲染）。

---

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

### 步骤 3：组装 Markdown 并封装输出

组装以下 Markdown（错误信息优先）：

```
## 日志摘要

**服务（PSM）**：<psm>
**接口**：<method> <path>
**环境**：<env> | **时间**：<time>  耗时 <ms>ms

## 错误 / 警告

```
[Error] psm=xxx  msg=xxx  err=xxx
```

## 调用链路

- traceid: `xxx`
- 路径：客户端 → asgw → psm1 → psm2
```

若无 Error/Warn，错误段改为：`无异常，请求正常完成`

然后按"输出格式"封装为卡片 JSON 输出。

---

## +analyze：关键信息 + 根因分析 + 修复建议

先执行 `+query` 的步骤 1-2 获取日志数据，再继续以下步骤。

### 步骤 3：分析根因

根据错误信息判断：
- 错误类型（鉴权失败、超时、panic、依赖服务不可用、配置错误等）
- 出错位置（哪一层、哪个服务）
- 可能的触发原因

### 步骤 4：搜索飞书知识库

针对错误关键词搜索（使用 `lark-doc` skill 的 `docs +search`）：
- 错误码 / 错误信息片段
- 服务名 + "排查" / "问题"

### 步骤 5：组装完整 Markdown 并封装输出

组装以下 Markdown：

```
## 日志摘要

（同 +query 的摘要内容）

## 根因判断

xxx

## 修复建议

1. xxx
2. xxx

## 参考文档

- [文档标题](链接)
```

然后按"输出格式"封装为卡片 JSON 输出。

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
→ 封装为卡片 JSON 输出
```
