---
'buddy-agent-harness': minor
---

`doctor` now reports a subagent that pins its model. A definition under `.claude/agents/` whose frontmatter sets `model:` to anything but `inherit` gets a `pinned-model` finding. A pinned model fixes the subagent's tier whatever the task needs. The repair has no command and names no skill: keep the pin, choose a tier with `model-tier: top`, `mid`, or `low`, or remove it so the caller chooses.

Every finding row now carries a `severity` column, between `problem` and `cause`. It is `error` for a fault to repair and `advisory` for a choice the report questions, and only `pinned-model` is advisory so far. A consumer that reads the TOON findings table by column position has to account for the new column. `doctor` still exits `0` with findings of either severity. The library exports the `Severity` and `SubagentProblem` types.
