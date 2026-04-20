---
name: bytedance-dorado
description: "Operate Dorado (DataLeap) batch tasks via bytedcli: list projects/tasks/instances, get task details, create tasks, update SQL queries, compare SQL versions (diff), view version history, execute ad-hoc Hive SQL queries (adhoc exec), manage task drafts (update/test), manage python/notebook nodes (node create/get/save/submit/relation), get dependency recommendations (dep-recommendations), and browse folder structure. Use when tasks mention Dorado, DataLeap, batch tasks, data pipelines, hsql tasks, fsql tasks, stream_sql tasks, python tasks, notebook tasks, or executing Hive SQL / HSQL queries."
---

# bytedcli Dorado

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

- Dorado/DataLeap 批处理任务管理
- 查看项目、任务、实例列表
- 获取任务详情（包括源/目标数据库信息、SQL 代码、依赖任务 ID）
- 创建任务（指定 `--type`）
- 更新 SQL 任务（hsql/fsql/stream_sql）的查询（`task update --query`/`--type`）
- 通过 ad-hoc query API 执行临时查询（Hive SQL）
- 对比 SQL 版本差异（草稿 vs 发布版本、任意两个版本）
- 查看任务版本历史
- 浏览项目文件夹结构、查看文件夹下的任务和子文件夹
- 查看项目可用的 Yarn 队列
- 更新任务草稿配置（队列、集群、调度时间等）
- 测试运行任务草稿（debug run）
- 根据任务 SQL 获取依赖推荐（推荐可依赖的上游任务）
- 创建 python/notebook 任务节点（`node create`）
- 获取 python/notebook 节点草稿内容（`node get`）
- 保存 python/notebook 节点草稿（`node save`）
- 提交 python/notebook 节点上线（`node submit`）
- **注意**：`node` 子命令仅适用于 python 和 notebook 类型任务；SQL 类任务（hsql/fsql/stream_sql 等）请使用 `task-draft` 相关命令
- 当目标机房不在内置 region 列表里时，可先通过 `.dorado.env` 配置自定义 region，再继续调用 Dorado 命令
- 内置 region 默认走 JWT；自定义 region 可通过 `.dorado.env` 中的 `DORADO_REGION_<NAME>_AUTH=session` 显式声明页面态授权。未显式声明时，先按正常请求处理，只有命中明确的页面态鉴权迹象时，再执行 `bytedcli auth login --session`

## Agent Guidance

- 当用户已经明确给出一个不在内置列表里的 Dorado region 名称时，不要遍历或试探 `cn/sg/va/gcp/boe/boei18n`
- 先检查是否已存在对应的 `.dorado.env` 配置；若不存在，优先引导用户配置 `DORADO_REGION_<NAME>_API_BASE_URL`
- 若该机房已知依赖页面态 cookie，再补充 `DORADO_REGION_<NAME>_AUTH=session`
- 只有用户没有提供 region 名称时，才允许在内置 region 中选择或追问

## 前置条件

- 使用通用调用方式：`references/invocation.md`

> 执行前缀见 `references/invocation.md`；下面示例直接写 `bytedcli`。

## Quick start

Commands are grouped under `dorado project`, `dorado task`, `dorado folder`, `dorado instance`, and `dorado adhoc`. Old flat names (e.g. `dorado list-projects`, `dorado get-task`, `dorado adhoc-exec`, `dorado folder-structure`, `dorado folder-children`, `dorado task diff-query`, `dorado task list-versions`, `dorado task update-query`) still work as hidden aliases.

```bash
# 项目列表
bytedcli dorado project list --region boei18n --page 1 --size 20

# 任务列表
bytedcli dorado task list --region boei18n --project-id 458 --page 1 --size 20

# 搜索任务（通过名称、状态等基本信息过滤）
bytedcli dorado task search --region boei18n --project-id 458 --folder-id 123456 --status "init" --keyword "test_task"

# 高级搜索（支持同时搜索任务基本信息和代码内容，并支持按负责人或返回行数过滤）
bytedcli dorado task advanced-search --region boei18n --project-id 458 --keyword "SELECT * FROM" --search-scope "metadata,content" --owner username --limit 10

# 获取任务详情（包括源/目标信息、SQL 代码、依赖任务 ID）
bytedcli dorado task get 100274211 --region boei18n

# 创建任务
bytedcli dorado task create --type hsql --project-id 458 --name "demo_task" --region boei18n

# 更新 SQL 任务（hsql/fsql/stream_sql）的查询
bytedcli dorado task update 100274211 --query "SELECT * FROM table" --region boei18n
bytedcli dorado task update 100274211 --type hsql --region boei18n

# 对比 SQL 版本差异（默认：最新发布版本 vs 草稿）
bytedcli dorado task diff 100274211 --region boei18n
bytedcli dorado task diff 100274211 --from 5 --to 6 --region boei18n  # 版本 5 vs 版本 6
bytedcli dorado task diff 100274211 --from 5 --region boei18n          # 版本 5 vs 草稿

# 检查任务是否在线
bytedcli dorado task check-online 100274211 --project-id 458 --region boei18n

# 重跑任务（提交并部署）
bytedcli dorado task rerun 100274211 --project-id 458 --biz-date 2026-03-12 --message "rerun reason" --region boei18n

# 重跑任务（仅回溯，不部署）
bytedcli dorado task rerun 100274211 --project-id 458 --biz-date 2026-03-12 --no-deploy --region boei18n

# 上线任务（提交草稿并部署上线）
bytedcli dorado task online 100274211 --project-id 458 --region boei18n
bytedcli dorado task online 100274211 --project-id 458 --message "deploy v2" --skip-codes "-1005" --region boei18n

# 查看版本历史
bytedcli dorado task version list 100274211 --region boei18n

# 实例列表
bytedcli dorado instance list --region boei18n --project-id 458 --task-id 100274211

# 获取实例详情
bytedcli dorado instance get 258345284 --region boei18n

# 获取队列资源使用情况
bytedcli dorado task get-queue-resource --clusters snake,badge --queues root.snake_eprivacy_eng,root.badge_privacy_eng --region boei18n

# 查看项目可用的 Yarn 队列
bytedcli dorado project yarn-queues --project-id 458 --region boei18n

# 查看项目文件夹结构
bytedcli dorado folder structure --project-id 458 --region boei18n
bytedcli dorado folder structure --project-id 458 --root-id -2 --region boei18n  # 查看临时查询目录

# 查看文件夹下的子项（子文件夹和任务）
bytedcli dorado folder children --folder-id 268736 --project-id 458 --region boei18n

# 更新任务草稿配置
bytedcli dorado task-draft update 100274211 --queue root.pns_data_infra_core --cluster model01 --region boei18n
bytedcli dorado task-draft update 100274211 --sql "SELECT * FROM table" --region boei18n  # 更新 SQL 代码
bytedcli dorado task-draft update 100274211 --dependencies "100274200:0:set,100274201:0:set" --region boei18n  # 更新任务依赖

# 测试运行任务草稿（debug run）
bytedcli dorado task-draft test 100274211 --project-id 458 --region boei18n

# 获取依赖推荐（根据任务 SQL 推荐可依赖的上游任务）
bytedcli dorado task dep-recommendations 100274211 --region boei18n

# 获取目录树子节点（返回 UID-based uri，用于 node create 的 --parent-uri）
bytedcli dorado tree-nodes children --project-id {project-id} --region boei18n          # 查询根目录
bytedcli dorado tree-nodes children --project-id {project-id} --uri "task:///f{numericId}" --region boei18n   # 查询指定 uri 的子节点
bytedcli dorado tree-nodes children --project-id {project-id} --uris "task:///,task:///f{numericId}" --region boei18n  # 批量查询
# 返回每个子节点的 uid/name/type/uri/isLeaf；dir 类型子节点的 uri 即可作为创建任务时的 --parent-uri

# Python/Notebook 任务节点（仅适用于 python/notebook 类型任务；SQL 任务请用 task-draft）
# 创建节点（返回 nodeId，后续操作均通过 nodeId 进行）
bytedcli dorado node create --project-id {project-id} --name demo-python-task --type python --region boei18n
bytedcli dorado node create --project-id {project-id} --name demo-notebook --type notebook --parent-uri "task:///f{numericId}" --description "示例notebook" --region boei18n
# 创建时直接传入代码（inline）
bytedcli dorado node create --project-id {project-id} --name demo-python-task --type python --content "print('hello')" --region boei18n
# 创建时从文件读取代码
bytedcli dorado node create --project-id {project-id} --name demo-python-task --type python --content-file ./my_script.py --region boei18n
# 创建时同时传入代码和配置 metadata
bytedcli dorado node create --project-id {project-id} --name demo-python-task --type python --content-file ./my_script.py --metadata '{"configuration":{"computeResourceParam":{"engineId":"0"}},"description":"","name":"demo-python-task","type":"python"}' --region boei18n

# 获取节点草稿内容
bytedcli dorado node get --node-id NxyzABC --region boei18n

# 获取当前草稿（用于查看现有配置，包括 dataOutputs 等，再按需修改后回写）
bytedcli dorado node get --node-id NxyzABC --region boei18n --json

# 保存节点草稿（更新代码）
bytedcli dorado node save --node-id NxyzABC --content "print('hello')" --region boei18n
bytedcli dorado node save --node-id NxyzABC --content-file ./my_script.py --region boei18n

# 保存草稿同时登记任务产出（通过 metadata 中的 dataOutputs 字段）
# 登记 HDFS 产出
bytedcli dorado node save --node-id NxyzABC \
  --metadata '{"configuration":{"dataOutputs":[{"type":"hdfs","path":"/example/output/path"}]},"name":"demo-task","type":"python"}' \
  --region boei18n

# 登记 Hive 分区表产出
bytedcli dorado node save --node-id NxyzABC \
  --metadata '{"configuration":{"dataOutputs":[{"type":"partition","databaseName":"example_db","tableName":"example_table","partitions":[{"key":"date","value":"${date}"}],"namespace":"default"}]},"name":"demo-task","type":"python"}' \
  --region boei18n

# 登记其他类型产出
bytedcli dorado node save --node-id NxyzABC \
  --metadata '{"configuration":{"dataOutputs":[{"type":"other"}]},"name":"demo-task","type":"python"}' \
  --region boei18n

# 同时更新代码和产出登记
bytedcli dorado node save --node-id NxyzABC --content-file ./my_script.py \
  --metadata '{"configuration":{"dataOutputs":[{"type":"partition","databaseName":"example_db","tableName":"example_table","partitions":[{"key":"date","value":"${date}"}],"namespace":"default"}]},"name":"demo-task","type":"python"}' \
  --region boei18n

# notebook 草稿保存（含产出登记）
bytedcli dorado node save --node-id NxyzABC --content-file ./notebook.ipynb \
  --metadata '{"configuration":{"dataOutputs":[{"type":"hdfs","path":"/example/output/path"}]},"name":"demo-notebook","type":"notebook"}' \
  --region boei18n

# 查询 nodeId → taskId 映射（需要用 task 相关 API 时使用，如 get-task、list-instances 等）
bytedcli dorado node relation --node-id NxyzABC --region boei18n
# 批量查询（逗号分隔）
bytedcli dorado node relation --node-id NxyzABC,NxyzDEF --region boei18n

# 提交节点上线
bytedcli dorado node submit --node-id NxyzABC --project-id {project-id} --region boei18n
bytedcli dorado node submit --node-id NxyzABC --project-id {project-id} --message "deploy via bytedcli" --region boei18n

# 临时查询（exec）
# 前置条件：需要先在 Dorado 平台创建一个专用的临时查询任务作为执行载体
#   操作路径：Dorado 项目 > 临时查询 > 新建查询
#   创建后建议在临时查询页面将执行引擎切换为 Spark，再配置 dc/cluster/queue 并点击保存
#   保存后可直接从页面 URL 获取 task-id：`/query/<id>` 中的 `<id>` 就是 task-id，例如 `.../query/123456789?project=cn_123` 中的 `123456789`
#   只需创建一次，后续 exec 会自动继承该任务的 dc/cluster/queue 配置
#   ⚠️ --task-id 必须是临时查询任务；若传入已在线的生产任务，命令会拒绝执行以避免修改生产任务状态（--force 可绕过）
#   支持自动读取 ~/.local/share/bytedcli/data/.dorado.env 与当前目录 ./.dorado.env 中的 DORADO_EXEC_TASK_ID；当前目录配置会覆盖全局配置，适合按项目保存不同 task-id

# 简单 SQL（默认同步等待结果）
bytedcli dorado adhoc exec "SELECT count(*) FROM db.table" --task-id 100274211                     # 等待完成并展示结果
bytedcli dorado adhoc exec "SELECT * FROM db.table LIMIT 10" --task-id 100274211 -o result.csv     # 等待完成并下载 CSV

# 临时查询 — 复杂 SQL（异步提交，稍后查询）
bytedcli dorado adhoc exec "复杂SQL" --task-id 100274211 --no-wait                                 # 异步提交，返回 debugId
bytedcli dorado adhoc status --debug-id 12977673 --task-id 100274211                               # 查询状态
bytedcli dorado adhoc result --debug-id 12977673 --task-id 100274211                               # 展示结果
bytedcli dorado adhoc result --debug-id 12977673 --task-id 100274211 -o result.csv                 # 下载 CSV

# 查看临时查询执行历史
bytedcli dorado adhoc history --task-id 100274211                                                  # 查看临时查询执行历史
bytedcli dorado adhoc history --task-id 100274211 --only-mine                                      # 仅查看自己的执行记录
```

## Supported Regions

| Region | Description | Endpoint |
|--------|-------------|----------|
| `cn` | China (default) | data.bytedance.net |
| `sg` | Singapore Central | dataleap-sg.tiktok-row.net |
| `gcp` / `eu` | EU Compliance2 | dataleap-gp-ttp-eu.tiktok-eu.net |
| `boe` | BOE (CN) | data-boe.bytedance.net |
| `boei18n` | BOE (International) | data-boe.bytedance.net |
| `va` | US East (Virginia) | dataleap-va.tiktok-row.net |

Custom regions can be added via `~/.local/share/bytedcli/data/.dorado.env` or `./.dorado.env`, for example:

```env
DORADO_REGION_PIPOUS_API_BASE_URL=https://dataleap-pipous.example.net/dorado_api
DORADO_REGION_PIPOUS_ALIASES=us_pipo,pipo-us,pipo_us,uspipo

# Optional: only set this for Dataleap environments that require browser-session cookies
# DORADO_REGION_PIPOUS_AUTH=session
```

If the built-in region list does not cover the target IDC/region, prefer adding a custom region in `.dorado.env` instead of changing code. When `DORADO_REGION_<NAME>_SITE` is omitted, Dorado auth follows the global `--site` / `BYTEDCLI_CLOUD_SITE` setting.

`DORADO_REGION_<NAME>_AUTH` supports `jwt|auto|session`. Built-in regions default to `jwt`; custom regions default to `auto`. Use `session` for known special Dataleap environments that require browser-session cookies in addition to JWT. Without `AUTH=session`, keep the normal JWT flow first and only switch to `bytedcli auth login --session` when the target region shows explicit web-auth signals, such as JSON output already including `error.hint` / `error.auth_command`, login redirects, or web-side auth failures.

## Notes

- 需要结构化输出加 `--json`
- `task update --query` 支持 hsql、fsql、stream_sql 和 doris_sql 类型任务
- `task diff` 默认对比最新发布版本与草稿，可用 `--from`/`--to` 指定任意版本
- `instance list` 需要 `--project-id` 参数
- DTS 任务会显示源/目标数据库和表信息
- hsql 任务会显示 SQL 代码
- `task get` 文本输出会附带依赖任务 ID，便于快速查看上游关系
- `folder structure` 默认显示任务开发目录（root-id=-1），可用 `--root-id -2` 查看临时查询目录
- `node` 子命令（create/get/save/submit）仅适用于 python 和 notebook 类型任务；hsql/fsql/stream_sql 等 SQL 类任务请使用 `task-draft update` 更新草稿、`rerun-task` 提交上线
- `node create` 返回 nodeId（字符串）；需要 taskId 时，用 `node relation --node-id <nodeId>` 查询对应关系，再用 taskId 调用 `get-task`、`list-instances` 等命令
- `node relation` 支持批量查询，多个 nodeId 用逗号分隔；响应中 taskId 与 nodeId 按顺序一一对应
- `node save` 调用时 **必须同时传入 `--metadata`**；API 要求 metadata 不能缺失。标准做法是先用 `node get --json` 获取当前草稿，取出 `data.metadata` 字段，按需修改后整体回写，避免覆盖现有配置
- `node save --content-file` 支持直接传入 Python 脚本路径或 notebook (.ipynb) 文件路径
- `node submit` 默认启用 autoRelease=true（提交即部署），如需关闭可加 `--no-auto-release`
- `node save --metadata` 中的 `configuration.dataOutputs` 用于登记任务产出，支持三种类型：
  - `{"type":"hdfs","path":"<hdfs路径>"}` — 登记 HDFS 产出
  - `{"type":"partition","databaseName":"<库名>","tableName":"<表名>","partitions":[{"key":"date","value":"${date}"}],"namespace":"default"}` — 登记 Hive 分区表产出
  - `{"type":"other"}` — 登记其他类型产出
- 修改产出登记时，建议先用 `node get --json` 获取当前 metadata，在现有配置基础上修改 `dataOutputs` 后整体回写，避免覆盖其他配置字段
- Python 任务提交上线（`node submit`）前，须在 metadata 的 `configuration.conf` 中设置 `operator.parameter.jobType`，默认填 `"cronjob_with_image"`；否则会报"部署类型不能为空"
- `tree-nodes children` 返回的是 IDE 层的 UID-based URI（如 `task:///f{numericId}/{nodeUid}`），与 `folder-structure`/`folder-children` 返回的老式数字 ID 不同；创建 `node create` 时的 `--parent-uri` 必须使用 `tree-nodes children` 返回的 URI，不能用 `task:///f{numericId}` 格式
- `task-draft update` 支持更新队列、集群、调度时间、SQL 代码、任务依赖等配置
- `task-draft update --dependencies` 接受 `taskId[:offsets:offsetsType]` 格式的逗号分隔列表，offsets 默认 0，offsetsType 默认 set（如 `123,456` 等同于 `123:0:set,456:0:set`），可配合 `task dep-recommendations` 获取推荐依赖
- `task-draft test` 返回 Debug ID，可用 `adhoc status` 查询状态，用 `adhoc result` 获取结果
- `task dep-recommendations` 解析任务 SQL 并推荐产出相关表的上游任务，便于快速配置任务依赖

## References

- `references/dorado.md`
