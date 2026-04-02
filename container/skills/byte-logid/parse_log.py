#!/usr/bin/env python3
"""
Parse logservice response JSON and extract key fields.
Usage: curl ... | python3 parse_log.py
       cat response.json | python3 parse_log.py [--errors-only]
"""

import json
import sys


def parse(data: dict, errors_only: bool = False):
    items = data.get("data", {}).get("items", [])
    print(f"总条数: {len(items)}")
    print()

    for item in items:
        psm = item["group"]["psm"]
        for v in item["value"]:
            level = v["level"]
            kv = {k["key"]: k["value"] for k in v["kv_list"]}
            msg = kv.get("_msg", kv.get("msg", ""))
            err = kv.get("error", kv.get("err", ""))

            if errors_only and level not in ("Error", "Warn") and not err:
                continue

            line = f"[{level}] psm={psm}"
            if msg:
                line += f" msg={msg[:200]}"
            if err:
                line += f" err={err[:200]}"
            print(line)


if __name__ == "__main__":
    errors_only = "--errors-only" in sys.argv
    data = json.load(sys.stdin)

    if data.get("error_code", 0) != 0:
        print(f"API error: {data.get('error_message')}", file=sys.stderr)
        sys.exit(1)

    parse(data, errors_only=errors_only)
