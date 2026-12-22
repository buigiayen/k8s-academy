# Feature development (orchestrator runbook)


## 0. Intake
Inspect repository and root guidance. Confirm goal and scope. Classify as small or complex; small tasks bypass this process. Ask only material unresolved questions. GitHub mode requires explicit approved repo/project and mutation scope; otherwise use local draft mode.

## 1. Discover and design
Primary delegates BA, architecture, and UI/DB discovery as independent read-heavy tasks if suitable. Wait, reconcile facts and write .ai/specs/<feature>/ documents (requirements, technical-design, api-contract, acceptance criteria). Obtain decisions on breaking behavior, sensitive data and migrations before code.

## 2. Create a task plan
Use .ai/plans/PLANS.md and task-plan.json. PM proposes IDs and graph. Primary validates DAG, agent mapping, ownership and acceptance criteria. Record baseline commit and protected dirty files. Register using Create-Task in dependency order only after approval. Keep same IDs on retry and verify all registrations.

## 3. Dispatch loop
- Fetch Get-ReadyTasks for approved RunId; in local mode select only tasks whose dependencies are truly verified.
- Select independent tasks (maximum 4 active subagents, fewer if shared paths); prefer one writer per shared file/contract. Use isolated worktrees if supported, or serialize.
- Primary calls Start-Task and verifies In Progress before dispatch. Do NOT dispatch on ambiguous start.
- Spawn named specialist using its custom agent name, with full task packet (.ai/templates/task-packet.md): baseline, scope, allowed paths, contract, test commands, forbidden changes, expected result.
- Workers implement and report only; primary waits and inspects actual changes. Never assume agent success equals code success. If no tool support, work sequentially and disclose.
- Primary moves to review, commissions read-only review (security if relevant), resolves and re-reviews findings. Move to testing after review passes. Run relevant tests/validation and inspect exit status.
- Complete using actual evidence; otherwise Fail with next action. Never mark a blocked task Done to release dependencies.
- Re-fetch ready tasks after each wave. Stop if no tasks ready but unfinished exist; inspect missing/cyclic deps, statuses and retry limits. No indefinite polling.
- Checkpoint .ai/memory/handoff.md after each wave. Use Resume-Workflow on restart; never blindly re-dispatch In Progress.

## 4. Integrated quality gate
Run repo-discovered build, lint, typecheck, integration and security checks appropriate to change; inspect final diff and user criteria. Confirm no unrelated changes, sensitive data, or unsafe migration. Report unrun checks and blockers. No automatic PR/merge/push/deploy.

## 5. Finish
Update docs/ADR, summarize Project and evidence, record follow-ups. Only move plan to completed once criteria are met. Report pending external operations.
