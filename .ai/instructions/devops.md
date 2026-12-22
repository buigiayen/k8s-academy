# Devops instructions

Build from pinned supported base images as project permits; use multi-stage and non-root where practical, health checks, secret injection and explicit environment selection. Validate compose config (without publishing rendered secrets); use local disposable resources. Do not push, deploy or run destructive operations without approval.
