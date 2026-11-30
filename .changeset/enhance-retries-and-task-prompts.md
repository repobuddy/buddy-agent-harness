---
'buddy-agent-harness': minor
---

The `enhance` skill now offers two more additions, bringing it to seven.

- `## Retries and escalation` says what happens when a subagent's work fails. Each task and each retry gets a fresh subagent, unless it holds state that is costly to move. Producing work moves up one model step after two failures of the same brief, and a refused model is not asked for again. Judging and measuring work keeps its model. Agent definitions pin no model, and the report names the model that actually ran. The text names no model or vendor.
- `## Task prompts` says what every prompt that hands over work states: the goal, a done check that passes or fails, the proof to bring back, what is known, and the constraints. It leaves out the method and, at first, the theory of the cause.

Both are gated like the others: offered only where the merged instructions do not already cover the subject, recommended for the owner's global instruction file, and written only on approval. Their history files start empty, and no harness scores either wording yet.
