# bytedcli Command Surface

用这个文件把用户任务映射到顶层命令域。它不是完整子命令手册；需要精确参数或最新子命令时，继续执行：

```bash
bytedcli <domain> --help
```

## 目录

- General utilities
- Code, release, and configuration
- Collaboration, docs, and AI knowledge
- Data, storage, and analytics
- Runtime, logs, and observability
- Quick routing by artifact

## General utilities

- `auth`: SSO 登录、登出、状态、用户信息、ByteCloud JWT、Codebase JWT。
- `mcp`: 用同一套 Commander 命令树启动 stdio MCP server。
- `self`: bytedcli 自管理能力；当前包含 `self update`（升级全局 npm 安装）和 `self tracking`（匿名 agent 使用追踪管理）。

## Code, release, and configuration

- `codebase`: 仓库、MR、Review、Issue、评论、文件、Check Runs、CI、Merge Queue、创建分支。
- `bam`: PSM 列表/搜索、方法列表/详情、版本列表、IDL 更新。子组：`psm`/`method`/`version`/`idl`；旧的平铺命令保留为隐藏别名。
- `agw`: AGW 产品列表/搜索/详情、服务搜索、环境注册、IDL 更新与发布。子组：`product`/`service`/`env`/`idl`；旧的平铺命令保留为隐藏别名。
- `bits`: develop 任务、lane、流水线、release workflow、RPC 调用。
- `test-plan`: Bits 测试计划用例获取，脑图解析并导出 Markdown。
- `bitsai`: 研发知识、研发资产、TCE/TCC/FaaS/Goofy 等工程问答。
- `scm`: 仓库列表/搜索/创建/构建/构建日志、版本列表。子组：`repo`（含 `repo version`）；旧的平铺命令保留为隐藏别名。
- `luban`: Luban npm 包查询；当前覆盖 `search`，支持按 `--npm` 查询 Bytedance 或 TTP Luban 里的 bnpm 包记录，并可选传 `-v/--package-version` 做版本前缀过滤；传 `--site us-ttp` 时切到 TTP 环境。
- `manta`: Manta 数据探查平台；当前覆盖 `auth login`（浏览器登录 DataLeap Manta）、`yarn-queues`（列出用户可用的 YARN 队列）和 `profile rule create`（创建数据探查任务）；支持 `--region`（cn/sg/va/eu，默认 cn）、`--db-name`、`--tb-name`、`--partitions`、`--columns`（简写 `name:type,...` 或 JSON 数组）、`--yarn-cluster`、`--yarn-queue`（先通过 `yarn-queues` 探测）；鉴权使用 DataLeap session cookie（需先 `npm install -g puppeteer-core` 再 `bytedcli manta auth login --region <region>`）；cn 走 `prod` 站点 SSO，sg/va/eu 走 `i18n-tt` 站点 SSO。
- `coral`: Coral 元数据平台；当前覆盖 `ai-generate`，触发 AI 生成资产使用说明文档；`--table-name`、`--operator` 必填，资产全限定名根据表名与区域 cid 自动拼接；`--region`（cn/sg/gcp/va/mycis，默认 sg）、`--generate-type`（默认 ASSET_INSTRUCTION）可选；鉴权优先使用 Session Cookie，也支持 JWT 自动 fallback。
- `overpass`: IDL 同步、代码生成、生成分支。
- `goofy`: 站点、项目、部署、region、quick preview、回滚、channel。
- `tcc`: namespace、配置查询、创建、更新、发布、deployment detail、审批。子组：`namespace`/`config`/`deployment`/`env`/`site`；旧的平铺命令保留为隐藏别名。
- `tce`: 服务列表/搜索/详情、集群列表、实例列表/搜索、发布工单列表/详情/取消、env cascader、lane 部署。子组：`service`/`cluster`/`instance`/`deployment`；旧的平铺命令保留为隐藏别名。
- `env`: 环境搜索、标准环境、创建、设备、审计、TCE 服务升级/部署。子组：`site`/`service`/`device`/`ticket`；旧的平铺命令保留为隐藏别名。
- `faas`: 查询 FaaS 服务、集群、触发器，并查看单个 trigger 的完整详情；适合快速确认函数信息、部署目标和触发来源。
- `volcano`: Volcano Engine OpenAPI；当前覆盖 veFaaS 函数、实例、release、沙箱函数、sandbox、sandbox image，CR 镜像仓库资源，TLS topic/log，VKE 集群/节点池，以及 VPC、NAT 网关、子网、安全组等资源查询。
- `bytecloud` / `cloud`: 站点、vregion、VDC 等字节云基础信息。
- `netlink`: 域名、路径、topology、servername、域名配置。
- `neptune`: dispatch、stability、rate limit、security 治理配置。
- `settings`: app_settings whitelist 的新增、保存、删除、列表、详情。
- `cloud-ticket`: 工单查询、审批、按创建者/待审批/全部筛选。
- `kani`: Kani 权限审批工单列表；当前覆盖 `kani approval list`，默认读取 request 页语义，并支持 applicant / reviewer、running / finished、urgent bucket 等筛选。文本输出会尽量贴近 Kani 页面卡片字段，同时保留完整工单 ID 和 workflow_id。
- `dkms`: data key 查询、权限检查、权限列表、授权。
- `kmsv2`: keyring、customer key、ACL 权限管理。
- `iam`: 员工信息查询。

## Collaboration, docs, and AI knowledge

- `feishu`: 文档、Wiki、评论、Drive 媒体、日历、会议、任务、Sheet、Bitable、消息、聊天。
- `starling`: Starling 文案平台 OpenAPI；当前覆盖业务线、项目、空间/任务文案，以及项目内文案搜索。
- `cloud-docs`: 云文档搜索、业务列表、文档列表、Markdown 正文获取。
- `meego`: OAuth 登录后的资源命令域，优先使用 URL 或资源化子命令，不要手拆 MCP tool 名；常用入口有 `workitem`、`view`、`comment`、`chart`、`team`、`node`、`state`，URL 优先如 `comment list --url <workitem-url>`、`chart list --url <view-url>`、`view get --url <view-url>`、`workitem get --url <workitem-url>`，流转前置检查用 `state transition required get`，`array<string>` 类型原生参数除 JSON 外也支持单值、逗号或竖线分隔（如 `--user-keys foo,bar` 或 `--user-keys foo|bar`），非 JSON 模式优先输出表格，查评论、图表、团队、成员、排期时默认看文本模式即可。
- `fornax`: prompt workspace、prompt 查询、创建、更新、发布。
- `aime`: AIME space 列表/详情、session 创建/获取/列表/发送(附件上传，支持 `--site i18n-tt` 切 TikTok ROW 域名)、chat、interactive、DeepWiki。子组：`space`/`session`；旧的平铺命令保留为隐藏别名。
- `tika`: Tika AI 对话、conversation、model、space。

## Data, storage, and analytics

- `rds`: 收藏数据库、库详情、表、schema、SQL 查询、BPM 工单（含 `bpm permission apply`、`bpm update --sql`）。子组：`db`/`slow`/`alert`/`ops`/`bpm`（含 `bpm permission`）；旧的平铺命令保留为隐藏别名。
- `bytedoc`: ByteDoc 数据库搜索、关注列表、详情、集合、慢查询、经典版数据查询。
- `dataq`: 海外 DataQ RDS 查询，主要覆盖 `i18n-tt` 站点。
- `hive`: DataLeap 资产搜索、schema、lineage、partition、rows。
- `aeolus`: dashboard/dataset 搜索、字段详情、SQL 查询、权限申请。
- `dorado`: project、task、folder、instance、query diff、ad-hoc SQL 执行与结果查询。子组：`project`/`task`/`folder`/`instance`/`adhoc`；旧的平铺命令保留为隐藏别名。
- `tqs`: Table Query Service SQL 执行。
- `es`: Elasticsearch DSL 查询、mapping 查询与更新。
- `cache`: Redis 服务搜索、慢日志、大 key、工单、命令执行。
- `bmq`: Kafka topic 列表/详情、cluster 列表、consumer 列表、mirror 列表。子组：`topic`/`cluster`/`consumer`/`mirror`；旧的平铺命令保留为隐藏别名。
- `tos`: bucket、用户信息（`get-user-info`）、用户记录、站点与 vregion。`user-info` 已重命名为 `get-user-info`，旧名保留为隐藏别名。
- `dolphin`: 动态决策平台（事件、规则组、规则）查询与测试用例检查。子组：`event`（含 `event group`/`event var`/`event param`）/`group`（含 `group factor`/`group feature-env`/`group testcase`）/`rule`；旧的平铺命令保留为隐藏别名。

## Runtime, logs, and observability

- `cronjob`: 挂载、可用 zone、任务、执行记录、实例详情、重跑、debug。
- `log`: PSM 日志、LogID 查询、实例日志、日志聚类。
- `apm`: service preview、QPS、下游、Redis 监控。子组：`service`/`redis`；旧的平铺命令保留为隐藏别名。
- `slardar-web`: query assistant、告警 URL 分析、`alarm-rule-list`、`alarm-history`。

## Quick routing by artifact

- `code.byted.org/.../merge_requests/...`、`issues/...`、仓库路径：走 `codebase`
- `bytedance.larkoffice.com/...`、`larksuite.com/...`、sheet / bitable / doc / wiki 链接：优先 `feishu`
- `starling.bytedance.net/...`、Starling 项目 / 空间 / OpenAPI 文档：优先 `starling`
- Cloud Docs 文档搜索/正文：`cloud-docs`
- `cloud.bytedance.net/tcc/.../publish-details/...`：`tcc deployment get` / `tcc deployment approve`
- `cloud.bytedance.net/bytedoc/...`：`bytedoc`
- TCE deployment / service / cluster 页面或 deployment id：`tce`
- Goofy deploy / preview 页面、静态站点目录：`goofy`
- Redis、slow log、big key：`cache`
- ES index、mapping、DSL：`es`
- Hive 表、Dorado task id、报表 dataset：在 `hive` / `dorado` / `aeolus` 间选
- Slardar 告警页 URL：`slardar-web analyze-alarm-url`

## Quick routing by user intent

- “帮我登录 / 看当前账号 / 拿 token”：`auth`
- “看 MR / 发 review / 查 CI / 回评论”：`codebase`
- “查某个 TTP-US npm 包在 Luban 里是否存在 / 看某个版本前缀”：`luban`
- “更新配置 / 发配置 / 审批发布单”：`tcc`
- “部署服务 / 看实例 / 查 cluster”：`tce` 或 `env`
- “看 FaaS 服务 / cluster / trigger / 控制台最新发布状态”：`faas`
- “看火山引擎函数 / 实例 / 实例日志 / 发布状态 / 发布记录 / 发起发布 / sandbox / sandbox image / CR / TLS topic / TLS 日志 / VKE / VPC / NAT 网关 / 子网 / 安全组”：`volcano`
- “查 Starling 项目 / 创建 Starling space / 搜索文案 key / 配置 Starling AKSK”：`starling`
- “查文档 / 改文档 / 发飞书消息 / 约会议”：`feishu`
- “查技术文章 / 内部知识 / AI 问答”：`bitsai`、`tika`、`aime`
- “查 ByteDoc 数据库 / 看慢查询 / 查集合 / 看关注列表”：`bytedoc`
- “跑 SQL / 查 schema / 看 lineage / 查报表字段”：`rds`、`hive`、`dorado`、`aeolus`、`dataq`、`tqs`
- “查日志 / 指标 / 告警 / Redis / Kafka”：`log`、`apm`、`slardar-web`、`cache`、`bmq`

## Notes

- 当多个域都可能成立时，优先选更贴近原始对象的域。
- 当任务目标是"把 bytedcli 暴露给宿主作为工具"，直接用 `mcp`，不要再手工包一层自定义 server。
- Global verb renames: `view` -> `get`, `edit` -> `update`, `find` -> `search`, `detail` -> `get`, `patch` -> `update`. Old names still work as hidden aliases.
- Global flag renames: `--page-num` -> `--page`, `--begin` -> `--start`, `--dbname` -> `--db-name`. Old names still work as hidden options.
