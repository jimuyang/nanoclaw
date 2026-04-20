# End-to-End Flamegraph Workflow

This document describes the complete automated workflow for creating, polling, and retrieving CPU flamegraphs from ByteDog.

## Step 1: Determine which TCE site the PSM lives on

```bash
for site in prod i18n-tt ttp-us-limited ttp-eu; do
  count=$(bytedcli tce instance list --psm <PSM> --env prod --page-size 1 --tce-site $site --json 2>/dev/null \
    | python3 -c "import sys,json; d=json.loads(sys.stdin.read()); print(d.get('data',{}).get('page_info',{}).get('total_count',0))" 2>/dev/null)
  [ "$count" -gt 0 ] && echo "$site: $count pods"
done
```

Map TCE site to ByteDog configuration:

| TCE Site | BYTEDCLI_CLOUD_SITE | Console Domain | IDC examples |
|----------|-------------------|----------------|--------------|
| prod | prod | bytedog.bytedance.net | LF, HL |
| i18n-tt | i18n-tt | bytedog-i18n.bytedance.net | MY, SG, USEAST |
| ttp-us-limited | i18n-tt | bytedog-i18n.bytedance.net | USEAST5, USEAST8 |
| ttp-eu | i18n-tt | bytedog-i18n.bytedance.net | NO1A |

## Step 2: Pick a healthy pod

```bash
bytedcli tce instance list --psm <PSM> --env prod --page-size 5 --tce-site <site> --json
```

From the response, use:
- `name` field as the `podname` parameter
- `idc` field as the `idc` parameter

## Step 3: Create flamegraph task

Authentication (JWT) is handled automatically by `bytedcli`. If auth fails, bytedcli will prompt for login.

```bash
bytedcli bytedog flamegraph create --pod <pod_name> --idc <IDC> --type cpp --duration 30 --frequency 99 --tce-site <site> --json
```
```

### Flamegraph type parameter

| Language | `type` value | Notes |
|----------|-------------|-------|
| C++ | `cpp` | Default, uses perf |
| Java | `java` | Uses async-profiler |
| Python | `python` | Optional: `python_subprocess`, `include_idle`, `include_native` |

### CLI options

| Option | Description |
|--------|-------------|
| `--pod <name>` | Target pod name (required) |
| `--idc <idc>` | Pod IDC (required) |
| `--type <type>` | Language type: `cpp`, `java`, `python` (default `cpp`) |
| `--duration <seconds>` | Sampling duration in seconds (default `30`) |
| `--frequency <hz>` | Sampling frequency in Hz (default `99`) |
| `--target <target>` | Target type: `tce`, `k8s`, `machine`, `bytefaas`, `yarn` (default `tce`) |
| `--tce-site <site>` | ByteDog site: `prod`, `i18n-tt`, etc. |

### Create response

```json
{
  "id": 39418450,
  "status": "INIT",
  "creator": "username",
  "type": "CPU_CPP_FLAMEGRAPH_ON_TCE"
}
```

## Step 4: Poll for completion

Wait ~40 seconds (duration + processing time), then poll:

```bash
bytedcli bytedog flamegraph get --id <task_id> --tce-site <site> --json
```

### Status values

| Status | Meaning |
|--------|---------|
| `INIT` | Task created, not started |
| `RUNNING` | Actively sampling |
| `GOOD` | Completed successfully |
| `BAD` | Failed |

Poll every 10 seconds until terminal state (`GOOD` or `BAD`). Max 5 retries.

### Detail response fields (on GOOD)

| Field | Description |
|-------|-------------|
| `func_rank_url` | Top functions by CPU% |
| `total_func_rank_url` | Total function ranking |
| `perf_script_url` | Raw perf script output (gzipped) |
| `perf_stack_url` | Collapsed stack traces |
| `func_relation_url` | Function call graph (pprof format) |
| `pb_stack_file_url` | Protobuf stack file |
| `hotspot` | Auto-detected hotspot info |
| `conclusion` | AI-generated conclusion |

## Step 5: Present results

- Console URL: `https://<console_domain>/flamegraph/<task_id>`
- The console provides an interactive flamegraph viewer

## Step 6: List flamegraph tasks

```bash
bytedcli bytedog flamegraph list --pod <pod_name> --idc <IDC> --tce-site <site> --json
```

## Other profiling targets

Replace `tce` in the API path for other targets:

| Target | API path | Use case |
|--------|----------|----------|
| `tce` | `/api/v2/cpu/flamegraph/tce/...` | TCE containers |
| `k8s` | `/api/v2/cpu/flamegraph/k8s/...` | Kubernetes pods |
| `machine` | `/api/v2/cpu/flamegraph/machine/...` | Bare metal |
| `bytefaas` | `/api/v2/cpu/flamegraph/bytefaas/...` | ByteFaaS functions |
| `yarn` | `/api/v2/cpu/flamegraph/yarn/...` | YARN containers |
