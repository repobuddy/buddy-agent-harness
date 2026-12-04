---
"buddy-agent-harness": minor
---

`enhance` offers an eighth `AGENTS.md` addition, and `doctor` reports whether it is in place.

- `## Automate the user's steps` has the agent do every step its tools can reach instead of handing it to the user. It asks permission, in one line naming the exact action, before anything outward-facing or hard to undo, and the text names those actions. When the harness blocks a step, it asks once for a narrow permission rule. It leaves the user only decisions and the steps no tool can reach, and waits on CI, deploys, and merge queues in the background. Like every addition, it is written only on the owner's approval.
- `doctor` reports a new `additions` section, one row per file that holds the section, with a `status` of `current`, `outdated`, `edited`, or `missing`. Only `outdated` raises a finding, `addition-outdated`, which is advisory and routes to `enhance`. The library exports `diagnoseAdditions`, and `buildDoctorReport` takes the rows as a fifth argument.
