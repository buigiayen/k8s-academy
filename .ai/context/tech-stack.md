# Tech Stack

Actual packages pinned in root package.json/package-lock.json.
- Next.js 16.5.3 App Router, React/React DOM19.3.1, TypeScript6.0.3.
- Trusted Git MDX: next-mdx-remote6.0.0; Zod4.6.7 schema.
- Tests: Vitest5.1.2, Playwright1.66.1, axe-core integration; YAML parser2.9.1.
- ESLint9.39.5 with eslint-config-next16.5.3. npm emitted an ESLint support deprecation notice during installation; version is dictated by resolved tooling compatibility, no known audit vulnerabilities at initial install.
- Windows runtime observed: Node26.14.0/npm11.21.3. Do not infer Linux/browser compatibility beyond reported checks.
- Labs: Kubernetes1.36.4 with kind0.33.0, Docker provider; pinned node image in lab documentation/scripts. No cloud services required.
- Advanced: Traefik3.8.3 image pinned by digest for real Ingress; Helm4.3.3 verified binary for chart lint/render; Kustomize from kubectl1.36.1. No npm dependency change. Gateway CRDs/Metrics API/enforcing CNI not automatically installed.
- No .NET or SQL Server app is implemented; installed dotnet SDK does not imply application dependency.
