---
'buddy-agent-harness': patch
---

`doctor` no longer reports the skills bridge, such as `.claude/skills`, as missing while `.agents/skills` holds no skill folder, and `init` no longer creates it. A `.gitkeep` does not count as a skill. A bridge that already exists is still listed and checked, and one is reported missing and created again as soon as the first skill folder appears.
