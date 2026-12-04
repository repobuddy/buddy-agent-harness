---
'buddy-agent-harness': patch
---

The skill forwarders are rebuilt with universal-plugin 0.24.2. When a forwarder falls back to the published package, it now runs `npx -y --prefix=<forwarder folder>`, so the fallback works from the root of a pnpm workspace that has the package as a nested dependency instead of failing with `<bin>: not found`.
