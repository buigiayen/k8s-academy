# Repository Map

Actual implementation introduced 2026-12-22.
- Frontend: apps/web (Next.js App Router + React + TypeScript).
- Shared validation/contracts: packages/contracts/src.
- Lessons/reference: content/lessons.json, content/lessons/*.mdx, content/references.json.
- Extension: content/advanced-lessons.json, content/advanced-references.json, labs/advanced-catalog.json; loader merges statically imported JSON. Registry controls expected counts. Advanced runner: scripts/labs/advanced.ts (--static or --ingress-runtime).
- Local training: labs/, examples/notes-app/, scripts/labs/.
- Root npm workspace and package-lock.json owned by primary; do not create nested lockfiles.
- Unit tests: tests/unit; browser tests: tests/e2e; content checker: scripts/content/validate.ts.
- Commands from repository root: npm run dev/build/start/lint/typecheck/test/test:content/test:e2e/test:labs.
- No .NET backend, SQL migration, account database or remote execution service in MVP.
- Generated paths: node_modules/, apps/web/.next/, test-results/, playwright-report/, *.tsbuildinfo, .tools/ (ignored, may include local lab kubeconfig; never read/log).
- Guidance: root AGENTS.md; scoped worker ownership recorded in execution-plan.md. Application evidence: .ai/reports/k8s-academy-mvp-validation.md.
