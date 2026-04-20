# TCC

```bash
bytedcli tcc site list
bytedcli tcc namespace list --tcc-site prod --page 1 --size 50
bytedcli tcc namespace search "keyword" --tcc-site prod --scope all --page 1 --size 50

bytedcli tcc config list "namespace" --region CN
bytedcli tcc config get "namespace" "config_name" --region CN --dir "/default"
bytedcli tcc config version list "namespace" "config_name" --region CN --dir "/default"
bytedcli tcc config version get "namespace" "config_name" --ver 3 --region CN --dir "/default"
bytedcli tcc config dir list "namespace" --env ppe_xxx --tcc-site i18n-bd
bytedcli tcc config meta list --env ppe_xxx --tcc-site i18n-bd

bytedcli tcc config create "namespace" "config_name" --env ppe --tcc-site prod --region CN --dir "/default" --description "demo config" --value "a: b"
bytedcli tcc config update "namespace" "config_name" --env ppe --tcc-site prod --region CN --value "a: b"
# When the config belongs to a synced region group (for example CN + China-East),
# config update automatically expands extend_regions and update_base_version to all existing copies in that group.
bytedcli tcc config import "namespace" --config-ids "123,456" --target-env ppe_xxx --tcc-site i18n-bd

# config create requires a non-empty --description and automatically falls back
# to the V2 service_id create API for former_tcc / tcc_v2 namespaces.
# config update also falls back to the V2 service_id upsert API for
# former_tcc / tcc_v2 namespaces, using the requested --region and --dir.
# deployment deploy also switches former_tcc / tcc_v2 namespaces to the TCC AG V2
# deploy path: config/upsert_deploy/v2 + deployment/list/base_info/step_info/operate.
# For unpublished former_tcc configs, V2 deploy expects the target latest version in region_confspace_version[].from_version, and remark should be written to config_data.note.
# In auto mode it keeps advancing "next" when no review is required; otherwise
# it returns the current review deployment for follow-up approval.
# Feature strategy env validation: when strategy_type=feature, --env must be
# ppe/ppe_* or boe/boe_* (e.g. ppe_demo, boe_demo).

# Deploy config (default: --publish-mode auto, auto start + finish when no review needed)
bytedcli tcc deployment deploy "namespace" "config_name" --env ppe --tcc-site prod --region CN
# When the config belongs to a synced region group (for example CN + China-East),
# deployment deploy automatically expands config_changes/check_review conf_ids to all existing copies in that group.

# Only create deployment, do not start (manual mode)
bytedcli tcc deployment deploy "namespace" "config_name" --env ppe --tcc-site prod --region CN --publish-mode manual

# Deploy with review support (auto mode): returns review info when review is needed
bytedcli tcc deployment deploy "namespace" "config_name" --env prod --tcc-site prod --region CN --publish-mode auto

# Force auto-publish regardless of review requirement
bytedcli tcc deployment deploy "namespace" "config_name" --env prod --tcc-site prod --region CN --publish-mode force-auto
```
