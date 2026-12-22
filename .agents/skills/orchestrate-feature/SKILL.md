---
name: orchestrate-feature
description: Coordinate a complex multi-component feature; skip tiny edits.
---

# orchestrate-feature

Read feature-development workflow and PLANS.md. Confirm acceptance criteria before implementing. Validate task DAG; request approval for GitHub target if using it. Dispatch independent ready tasks to named agents with task packet; primary verifies start, integrates changes, waits for responses, then reviews/tests. Stop on unresolved dependency or drift. Record handoff.

Follow AGENTS.md, assigned file scope and permission gates. Return .ai/templates/task-result.md format. Read only relevant references.
