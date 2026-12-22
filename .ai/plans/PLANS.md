# Execution plan standard

A plan is an editable intent document, not authoritative task status.
1. Establish goal, scope, baseline commit, dirty paths and acceptance criteria.
2. Record relevant spec, ADR and exact repo commands.
3. Define task DAG in a JSON file using .ai/templates/task-plan.json: runId, tasks[].taskId, title, description, acceptanceCriteria, agent, priority, dependencies, ownedPaths. IDs are unique and stable within the approved run; prefix with runId and colon.
4. Validate using python .ai/scripts/validate-plan.py <plan.json>. Verify path overlap across ready tasks (including shared lockfiles/contracts); serialize conflicts. A valid DAG alone does not establish safe parallel writes.
5. In GitHub mode register only the approved plan, reconcile all registrations, and persist issue links. In local mode do not write remote state.
6. Track decisions, evidence, surprises and handoff in plan Markdown. At checkpoints record exact commands and residual blockers. Re-read actual workspace when resuming.
7. Define review/testing requirements for each task, plus integrated feature gate. Do not mark a task complete if required evidence is missing.
