# Implementation contract — 2026-12-22

User requested implementation begin after the proposed plan. Proceed with the documented local self-study MVP assumptions. No remote API writes; contracts are TypeScript/Zod in packages/contracts/src/index.ts. Registry IDs in registry.ts are frozen for this run.

Lesson body: content/lessons/{slug}.mdx; metadata: content/lessons.json. IDs lesson-01 through lesson-12, slug/order fixed by registry. Prerequisites use lesson IDs. Every lesson has labId. Body mandatory headings: Vấn đề thực tế, Giải thích, Thực hành, Kết quả mong đợi, Lỗi thường gặp. Runtime renders objectives/quiz/source metadata alongside MDX.

Reference: content/references.json. Exactly 20 IDs from registry. category yaml/kubectl/system. resource + fieldPath apply to all entries (for system: command/setting name). version is descriptive supported baseline. requiredCondition describes context; defaultStatus distinguishes verified/none/unverified. Do not invent a default.

Labs: labs/catalog.json. IDs lab-01..lab-06; steps have title/explanation/command/expected. Cleanup restricted to training resources and requires explicit human action. Documentation and command strings never execute through the web. Training context kind-k8s-academy, namespace academy-lab. Six labs depend on each other sequentially.

Animation public component: default export Simulation({id}: {id: string}) from apps/web/src/components/animations/Simulation.tsx; accepted IDs registry animationIds. No autoplay. Hooks and controls internal. Export pure transitions from models.ts for tests.

Routes: /, /learn, /learn/[slug], /reference, /reference/[id], /labs, /labs/[id]. getLessons/getReferences/getLabs/getLessonBody in apps/web/src/lib/content.ts are server-only file loaders; do not import in client components. Import types via @contracts/index in web; relative contracts path in root tests/scripts.

Shared pure helpers searchReferences/normalizeSearch and progress types/parsing/toggle in packages/contracts/src/{search,progress}.ts. Storage integration belongs UI. Content only local reviewed MDX; no uploads.

Root package files owned by primary; agents must request dependency changes. Content, animation, UI and labs writers have disjoint paths; tests/unit/animations.test.ts belongs animation writer, tests/unit/labs.test.ts belongs lab writer, remaining tests primary/QA.
