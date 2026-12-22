# Compatibility baseline

Implementation started 2026-12-22 after user requested work begin. Proposed assumptions are the implementation baseline.

Web: Next.js 16.5.3, React 19.3.1; actual local runtime Node 26.14.0/npm 11.21.3. Dependencies pinned in lockfile. Windows local development; Linux via CI is a separate gate.

Lab tested locally: Kubernetes1.36.4, kind0.33.0, kubectl1.36.1, Docker29.9.3. Node image digest is pinned in labs/README.md. Primary ran real integration twice on Windows/PowerShell against Docker Linux containers; WSL2 walkthroughs and minimum hardware were not independently benchmarked. Do not infer wider OS/hardware compatibility from this local result.

Local self-study only; progress is not authenticated or synced. MDX only from trusted repository content. No uploads or server command execution.
