---
'buddy-agent-harness': patch
---

The skill scripts that forward to a CLI now run `npx` with `--prefix` set to the script's own folder. Before, inside a pnpm workspace where a nested project depends on the same package, `npx` took that copy as installed, skipped the download, and then failed to find its bin. The forwarders also no longer warn that a dependency's build output is older than `src/` when that dependency is an installed copy rather than a development checkout. They are regenerated with universal-plugin 0.24.2.
