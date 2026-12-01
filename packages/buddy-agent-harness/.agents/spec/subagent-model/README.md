# Subagent model

Every subagent definition that pins the model it runs on is reported as advisory.

## What

A subagent definition can name its model in its frontmatter. The harness then runs it on that model whatever the caller
chose and whatever the task needs. An easy task pays for a strong model, and a hard one is held to a weak one. The
harness runs the definition exactly as written, so nothing else reports it. Delegates that pinned models went
unnoticed in practice ([cursor/plugins#864](https://github.com/cursor/plugins/issues/864) and
[cursor/plugins#1272](https://github.com/cursor/plugins/issues/1272)).

The `doctor` command reports each such definition. A pin can be deliberate, so the finding is advisory: it asks the
owner whether to keep it, to choose a tier with `model-tier` instead
([decision 0014](https://cyber-uni.github.io/decisions/0014-model-tiers/)), or to leave the model to the caller
([decision 0013](https://cyber-uni.github.io/decisions/0013-model-choice-and-escalation/)).

## Non-goals

- **N1 Repairing.** The command never writes ([detect-and-repair](../detect-and-repair/README.md) R1), and no skill
  owns the answer. Whether a pin stays is the owner's choice.
- **N2 Judging the model.** Whether the pinned model suits the subagent is not checked, and neither is whether it
  names a real model.
- **N3 New subagent locations.** Only the subagent directories the package already declares for a harness are read,
  as [nonstandard-configuration](../nonstandard-configuration/README.md) K1 states.
- **N4 The `model-tier` key itself.** A definition that sets `model-tier` and no `model` is not reported. Whether its
  value is valid is not checked.
- **N5 The shape of the report and what severity means there.** [diagnosis-report](../diagnosis-report/README.md).

## Key terms

- **K1 subagent definition**: a Markdown file under a subagent directory the package declares for a harness.
- **K2 frontmatter**: the block between the opening and closing `---` lines at the top of a file.
- **K3 pinned model**: a non-empty `model` entry in a subagent definition's frontmatter whose value, unquoted, is
  anything but `inherit`.
- **K4 tier**: see [decision 0014](https://cyber-uni.github.io/decisions/0014-model-tiers/): `top`, `mid`, or
  `low`, under the key `model-tier`.
- **K5 severity**: see [diagnosis-report](../diagnosis-report/README.md) K10.

## Actors and goals

| ID | Actor | Goal |
| --- | --- | --- |
| A1.1 | repository owner | learn which subagents fix their own model, and decide whether each should |
| A2.1 | `doctor-buddy-agent-harness` skill | put each pin to the owner as a question, not act on it |
| A3.1 | session-start hook | not be told the run failed because a subagent pins a model |

## Use cases

### UC1 — Learn which subagents pin a model (A1.1, A3.1)

- **Trigger**: an agent or a person asks what is wrong with a repository's agent configuration.
- **Entry node**: S
- **Entry points**:
  - Command line (primary): `buddy-agent-harness doctor`.
  - Library: the exported report builder ([entry-point](../entry-point/README.md)).
  - Skill: the `doctor-buddy-agent-harness` skill runs the command.
- **Inputs**: the repository root.
- **Success**: each subagent definition with a pinned model is reported once, at its path, as advisory.
- **Extensions**:
  - **UC1.1** The definition sets `model: inherit`, or no model: nothing is reported.
  - **UC1.2** The file has no frontmatter, or names a model only in its body: nothing is reported.

### UC2 — Put a pin to the owner (A2.1)

- **Trigger**: an agent holds a pinned-model finding.
- **Entry node**: F
- **Entry points**:
  - Skill (primary): the `doctor-buddy-agent-harness` skill reads the finding.
  - Command line: the finding's repair in the `doctor` report.
- **Inputs**: one pinned-model finding.
- **Success**: the agent asks the owner whether to keep the pin, choose a tier, or leave the model to the caller, and
  changes nothing itself.

## Criteria

- **R1** (UC1, E1, E4) A subagent definition whose frontmatter pins a model yields exactly one finding, naming the
  definition's path.
- **R2** (UC1, E4) The pin is read the same whether the value is quoted or not, and whether or not a comment follows
  it.
- **R3** (UC1.1, E5) A subagent definition whose frontmatter sets `model: inherit`, quoted or not, yields no finding.
- **R4** (UC1.1, E5) A subagent definition whose frontmatter has no `model` entry, or an empty one, yields no finding.
- **R5** (UC1.2, E2, E3) A file with no frontmatter, a `model` line outside the frontmatter, and a file that is not
  Markdown each yield no finding.
- **R6** (UC1, E6) The finding's severity is advisory.
- **R7** (UC1, E6) A run whose only finding is a pinned model ends as a success, the same outcome as a healthy run.
- **R8** (UC2, E6) The finding's repair offers no runnable command, names the definition's path, and names the
  `model-tier` key with its three tiers and the option of removing the pin.
- **R9** (UC2, E6) Neither rendering of the repair names a repairing skill.
- **R10** (UC1, E1) A repository with no subagent directory yields no finding.

## Open questions

None.

## References

- [graph.md](./graph.md): how a file becomes a finding.
- [diagnosis-report](../diagnosis-report/README.md): where severity is carried.
- [detect-and-repair](../detect-and-repair/README.md): who the finding routes to.
- [decision 0013](https://cyber-uni.github.io/decisions/0013-model-choice-and-escalation/): the caller chooses the
  model.
- [decision 0014](https://cyber-uni.github.io/decisions/0014-model-tiers/): the tiers and their key.
