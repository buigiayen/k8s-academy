---
name: manage-github-project
description: Manage task lifecycle with existing GitHub Projects scripts; use only in approved project mode.
---

# manage-github-project

Read .ai/integrations/github-projects.md. Primary orchestrator validates plan, reads project/config, obtains approval before mutation, uses stable IDs and approved scope. Start before dispatch; update review then testing, and complete only with evidence. On ambiguous mutation read actual state before retry.

Follow AGENTS.md, assigned file scope and permission gates. Return .ai/templates/task-result.md format. Read only relevant references.
