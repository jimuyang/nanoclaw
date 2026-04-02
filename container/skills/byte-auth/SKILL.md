---
name: byte-auth
version: 1.0.0
description: "字节内部平台鉴权：通过飞书扫码完成字节云 SSO 登录，获取并缓存 JWT Token。当用户需要登录字节内部平台、获取 X-Jwt-Token、刷新鉴权 Cookie、或调用 logservice 等内部接口前需要鉴权时使用。触发词：byte-auth login / 字节云登录 / 获取jwt / byteauth"
---

# byte-auth

字节内部平台统一鉴权 skill。基于 `byteauth` 工具完成飞书扫码 SSO 登录，缓存 JWT Token 供后续接口调用使用。

## 核心流程

```
+login  →  byteauth qr（打印二维码，立即退出）→ 用户扫码 → byteauth poll（轮询完成登录）→ 保存 Cookie + 缓存 JWT
+jwt    →  读缓存（未过期直接返回）→ byteauth jwt（用已有 Cookie 刷新）→ 缓存新 JWT
+status →  显示当前登录状态和 JWT 过期时间
```

## 存储约定

| 路径 | 内容 |
|------|------|
| `~/.byteauth/cookies` | SSO Cookie（有效期 ~1天） |
| `~/.byteauth/pending.json` | qr 和 poll 之间的中间状态（token、business、start_url） |
| `~/.byteauth/jwt_cache.json` | JWT Token 缓存（含 token 和 exp 时间戳） |

## 二进制工具

`byteauth` 已预编译（Linux arm64），位于 `~/.claude/skills/byte-auth/byteauth`。

使用时用全路径调用，或先 export PATH：
```bash
export PATH="$HOME/.claude/skills/byte-auth:$PATH"
```

## Shortcuts

| Shortcut | 底层命令 | 说明 |
|----------|----------|------|
| `+login` | `byteauth qr` + `byteauth poll` | 飞书扫码 SSO 登录 |
| `+jwt` | `byteauth jwt` | 获取有效 JWT（自动读缓存或刷新） |
| `+status` | `byteauth status` | 查看当前登录和 Token 状态 |

---

## +login：飞书扫码登录

**场景：** 首次使用、Cookie 过期、`+jwt` 返回 unauthorized 时。

### 步骤 1：打印二维码（立即返回）

```bash
byteauth qr --region cn
```

命令立即输出二维码并退出，将 `{token, business, start_url}` 保存到 `~/.byteauth/pending.json`。

### 步骤 2：提示用户扫码

告知用户用**飞书 App** 扫描上方二维码，扫码后继续下一步。

### 步骤 3：轮询等待扫码完成

```bash
byteauth poll --region cn --timeout 120
```

- 每秒轮询一次，用户扫码后自动完成会话建立、写入 Cookie、缓存 JWT
- 输出"登录成功！"后结束
- 若超时或二维码过期，提示重新执行步骤 1

---

## +jwt：获取有效 JWT Token

**场景：** 调用字节内部 API 前需要 JWT。

```bash
byteauth jwt --region cn
```

- 缓存有效（距过期 >5 分钟）→ 直接输出缓存 token
- 缓存过期 → 用已有 Cookie 刷新，写入 `~/.byteauth/jwt_cache.json`，输出新 token
- Cookie 失效 → 输出 unauthorized，提示执行 `+login`

输出为纯 JWT 字符串，可直接用于请求 Header：
```
X-Jwt-Token: <byteauth jwt 的输出>
```

---

## +status：查看鉴权状态

```bash
byteauth status
```

输出示例：
```
Cookie 文件：/Users/xxx/.byteauth/cookies (修改时间 2026-04-01 11:30:00)
JWT 缓存：有效，剩余 43 分钟
```

---

## 错误处理

| 错误 | 原因 | 处理 |
|------|------|------|
| `byteauth: command not found` | PATH 未设置 | `export PATH="$HOME/.claude/skills/byte-auth:$PATH"` |
| `unauthorized - please run 'byteauth qr' first` | Cookie 过期 | 执行 `+login` |
| `二维码已过期` | 扫码超时 | 重新执行 `byteauth qr` |
| `no pending login found` | 未执行 qr | 先执行 `byteauth qr` |

---

## 使用示例

```
用户：byte-auth +login
→ 执行 byteauth qr，终端显示二维码
→ 提示用户扫码
→ 执行 byteauth poll，等待扫码完成
→ 输出"登录成功！"

用户：byte-auth +jwt
→ 执行 byteauth jwt
→ 返回：eyJhbGci...

用户：byte-auth +status
→ 执行 byteauth status
→ Cookie 文件：有效
   JWT 缓存：有效，剩余 43 分钟
```

---

## 参考文档

- [个人 Agent 助理：字节云鉴权与日志排查接入指南](https://www.feishu.cn/docx/Rqqgdxe3Moa6AqxuMancZ8tMnRf)
- [bdjwt 工具文档](https://bytedance.larkoffice.com/wiki/ZiUvwvBSTiIGDwkezUVcPJ1Wnyh)
- [命令行接入字节 JWT/SSO 登录（原理）](https://bytedance.larkoffice.com/docx/Bk9ydtBXRodzloxDKFPcgTFhnqh)
