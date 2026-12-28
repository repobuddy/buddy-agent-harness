# Addition diagnosis

The `doctor` command reports whether each `AGENTS.md` section it checks for the `enhance` skill is present and
carries the wording that skill offers now.

## What

The [enhance](../enhance/README.md) skill offers sections for `AGENTS.md` and writes each only on the owner's
approval. Once written, a section keeps the wording it was approved in. When `enhance` later retires that wording,
nothing tells the owner the section fell behind until someone runs `enhance` again.

`doctor` reports a row for each section it checks, today Automate the user's steps and Tools over instructions: the file it is in and whether it
is current, outdated, edited, or missing. Only an outdated section raises a finding, and that finding is advisory.
Whether a repository carries a section at all, and in whose words, is the owner's choice.

## Non-goals

- **N1 Writing a section.** The command never writes ([detect-and-repair](../detect-and-repair/README.md) R1). Only
  `enhance` writes a section, on the owner's approval.
- **N2 Judging coverage.** Whether other prose already covers a section's subject, and whose words an edited section
  is, are `enhance`'s judgment ([enhance](../enhance/README.md) UC1, UC6). The command compares text only.
- **N3 Every addition.** Only the additions this spec lists are checked. The others are judged by `enhance` alone.
- **N4 Whether a harness loads the global file.** That is
  [global-instructions](../global-instructions/README.md).
- **N5 The shape of the report and what severity means there.** [diagnosis-report](../diagnosis-report/README.md).

## Key terms

- **K1 addition**: see [enhance](../enhance/README.md) K4.
- **K2 checked addition**: an addition this command reports on. Two today: Automate the user's steps and Tools over instructions.
- **K3 instruction file**: the root `AGENTS.md` or `~/.agents/AGENTS.md`, the two files `enhance` writes an addition
  to.
- **K4 section**: the lines from a level-two heading that names the addition, outside a code fence, up to the next
  heading of level one or two, or the end of the file. The heading is matched whatever its case and whichever
  apostrophe it uses.
- **K5 same wording**: two texts equal once every run of whitespace is one space, the ends are trimmed, and a curly
  apostrophe is a straight one.
- **K6 status**: `current`, the section is the same wording as the addition's current text; `outdated`, the same
  wording as one of its retired wordings; `edited`, neither; `missing`, no instruction file holds the section.
- **K7 severity**: see [diagnosis-report](../diagnosis-report/README.md) K10.

## Actors and goals

| ID | Actor | Goal |
| --- | --- | --- |
| A1.1 | repository owner | learn whether a section `enhance` offered is there and still current |
| A2.1 | `doctor-buddy-agent-harness` skill | send an outdated section to `enhance`, and write nothing |
| A3.1 | session-start hook | not be told the run failed because a section is missing or outdated |

## Use cases

### UC1 — Learn where each checked addition stands (A1.1, A3.1)

- **Trigger**: an agent or a person asks what is wrong with a repository's agent configuration.
- **Entry node**: S
- **Entry points**:
  - Command line (primary): `buddy-agent-harness doctor`.
  - Library: the exported diagnosis ([entry-point](../entry-point/README.md)).
  - Skill: the `doctor-buddy-agent-harness` skill runs the command.
- **Inputs**: the repository root and the user's home directory.
- **Success**: the additions section holds a row for each instruction file that holds the section, with its status,
  or one `missing` row when neither does.
- **Extensions**:
  - **UC1.1** The section is a retired wording: the row is `outdated` and one advisory finding names the file.
  - **UC1.2** The section is in neither file, or is in other words: the row says so, and no finding is raised.

### UC2 — Bring an outdated section current (A2.1)

- **Trigger**: an agent holds an outdated-addition finding.
- **Entry node**: F
- **Entry points**:
  - Skill (primary): the `doctor-buddy-agent-harness` skill reads the finding.
  - Command line: the finding's repair in the `doctor` report.
- **Inputs**: one outdated-addition finding.
- **Success**: the agent runs `enhance`, which offers the current wording and replaces the section only on approval.

## Criteria

- **R1** (UC1, E1, E4) A section in the same wording as the addition's current text, in either instruction file, yields
  a `current` row naming that file, and no finding.
- **R2** (UC1, E1) A section that differs from the current text only in whitespace or the apostrophe's form is
  `current`.
- **R3** (UC1.1, E5) A section in the same wording as a retired wording yields an `outdated` row and exactly one
  finding naming that file.
- **R4** (UC1.2, E6) A section in neither the current nor a retired wording yields an `edited` row and no finding.
- **R5** (UC1.2, E2) When neither instruction file holds the section, or neither exists, the additions section holds
  one `missing` row with an empty path, and no finding.
- **R6** (UC1, E3) A section in both instruction files yields a row for each.
- **R7** (UC1, E2) A heading inside a code fence, or a heading of level three or deeper, does not count as the section.
- **R8** (UC1.1, E7) The outdated finding's severity is advisory, and a run whose only finding it is ends as a success.
- **R9** (UC2, E7) The outdated finding's repair offers no runnable command, names the file, and both renderings name
  the `enhance` skill and no other repairing skill.
- **R10** (UC1) The current text the command compares against is byte-identical to the text the `enhance` skill
  offers for that addition, and a test holds the two equal.
- **R11** (UC1) Automate the user's steps is a checked addition.
- **R12** (UC1) Tools over instructions is a checked addition.

## Open questions

None.

## References

- [graph.md](./graph.md): how a file becomes a row and a finding.
- [enhance](../enhance/README.md): what an addition is, and who writes one.
- [diagnosis-report](../diagnosis-report/README.md): where the additions section and severity are carried.
- [detect-and-repair](../detect-and-repair/README.md): who the finding routes to.
