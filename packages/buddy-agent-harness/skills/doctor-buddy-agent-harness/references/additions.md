<!-- Generated from src/diagnose-bridges/doctor-guidance.ts by scripts/generate-skills.ts. Do not edit by hand. -->

# Addition rows and findings

The `enhance` skill offers sections for `AGENTS.md` and writes each only on the owner's approval. For the ones listed in `additions`, `doctor` reports whether the section is there and whether it still carries the wording `enhance` offers now. It reads the root `AGENTS.md` and `~/.agents/AGENTS.md`, the two files `enhance` writes to, and reports a row for each one that holds the section.

| Status | What it means |
| --- | --- |
| `current` | the section is the wording `enhance` offers now, with only whitespace changed |
| `outdated` | the section is a wording `enhance` has since retired, and raises the finding below |
| `edited` | the section is neither, which may be the owner's own words; `enhance` judges whose they are |
| `missing` | neither file holds the section, and the row's `path` is empty |

| Finding | What it means | Repair |
| --- | --- | --- |
| `addition-outdated` | this file carries a section the enhance skill offers, in a wording the skill has since retired, so it lacks what the current wording added | run `/buddy-agent-harness:enhance` (pnpm install: `pnpm-buddy-agent-harness-enhance`), which offers the current wording and replaces the section only on approval |

**Advisory, not a fault.** An outdated section still says what it said when the owner approved it. `missing` and `edited` raise no finding at all: whether a repository carries a section is the owner's choice. When the owner asks for one, hand it to `/buddy-agent-harness:enhance` (pnpm install: `pnpm-buddy-agent-harness-enhance`), which shows the text and writes it only on approval.

Automate the user's steps tells the agent to run the steps its tools can reach instead of handing them to the user, and to ask permission in one line for anything outward-facing or hard to undo.

Tools over instructions tells the agent, before it adds an instruction, to check whether a script, lint rule, hook, or test can enforce it, and to propose that instead.
