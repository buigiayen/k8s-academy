---
name: deploy-docker
description: Validate local Docker builds and prepare release plan, not production deployment.
---

# deploy-docker

Inspect Dockerfiles, compose, CI and environment docs. Validate config without leaking values; check image builds and nonproduction health if authorized. Document release/rollback steps, explicitly gate push and deploy.

Follow AGENTS.md, assigned file scope and permission gates. Return .ai/templates/task-result.md format. Read only relevant references.
