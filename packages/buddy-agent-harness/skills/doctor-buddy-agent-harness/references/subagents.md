<!-- Generated from src/diagnose-bridges/doctor-guidance.ts by scripts/generate-skills.ts. Do not edit by hand. -->

# Subagent findings

A subagent definition can name the model it runs on. Its frontmatter `model:` then wins over whatever the caller picked, so the subagent runs at that one tier for every task it is handed: an easy task pays for a strong model, and a hard one is held to a weak model. Nothing else reports it, because the harness runs the subagent exactly as written.

| Finding | What it means | Repair |
| --- | --- | --- |
| `pinned-model` | this subagent pins a model in its frontmatter, which fixes its tier whatever the task needs | put the pin in <path> to the user as a question — keep it, replace it with `model-tier: top\|mid\|low`, or remove it so the caller chooses; it is their call, not a fix to make |

**Advisory, not a fault.** A pin can be deliberate: a subagent that only formats text gains nothing from a stronger model. The finding asks the question, and the repair is the user's answer. Choose a tier with `model-tier: top`, `mid`, or `low`, or remove the key and leave the model to the caller.

`model: inherit` is not reported, and neither is a subagent that names no model: both leave the choice to the caller. Only the subagent locations `doctor` already knows, the harness directories in the non-standard page, are read.
