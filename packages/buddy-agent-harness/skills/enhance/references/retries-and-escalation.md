# Addition: Retries and escalation

## Covered when

The merged view already tells the agent **what to do when a subagent's work fails: whether a retry
starts fresh, and when it moves to a stronger model**. Any of these counts:

- a rule that each task and each retry gets a fresh subagent, paired with when to resume one instead
- a rule for how many failures of the same brief move producing work to a stronger model, under any heading
- an explicit statement that this repository does not use subagents

A rule for picking a subagent's model before it starts, such as the cheapest that can do the job, is
not coverage: it says which model runs first, not what happens when that one fails. The Delegation
addition is that kind of rule. Neither is a retry rule for a flaky test or a network call, nor a rule
that appears only in a skill body — this addition is for the always-loaded file.

## Stale when

Compare the `## Retries and escalation` section already in the file against
`retries-and-escalation.history.md` by the procedure in step 3 of the skill, with the text below as
the current text.

`retries-and-escalation.history.md` holds no retired wording yet. Until it does, a section that is
not already current is compared against the text below, standing in for a retired wording: both
answers yes is this text edited, and gets the replacement offer; both no is the owner's own; a
disagreement you cannot tell. The paragraphs a replacement would remove are the ones the text below
does not contain.

A section that names models or tiers in place of "one step" is not thereby the owner's own: the
sentences decide, not the model names.

Where you cannot tell, the third answer needs a harness that scores this addition's wording, and none
does: `eval-delegation` scores Delegation's and `eval-list-identifiers` scores List identifiers', and
neither covers this one. Put two answers, not three, and say settling it by measurement would need a
harness that does not exist yet.

## Offer this text verbatim

```markdown
## Retries and escalation

If this harness can spawn subagents, start a fresh one for each task and for each retry. Resume a subagent only when it holds state that is costly to move, such as a checkout, uncommitted changes, or a running process.

When a subagent fails twice on the same brief, move that work up one step, to the next stronger model. Never retry a model that was rejected or refused. This applies to work that produces something; work that judges or measures it keeps its model, so that a verdict stays comparable with the ones before it.

An agent definition that pins a model bypasses this routing, so leave the model out of agent definitions and choose it where the work is handed out. Report the model that actually ran, and say so when the one you asked for was refused.
```

## Where it belongs

**Recommend the owner's own global instruction file, not this repository's `AGENTS.md`.**

The text says how the agent retries and escalates subagent work, which holds in every repository the
owner opens, so the global file, `~/.agents/AGENTS.md`, is its one home.

Offer this repository's `AGENTS.md` as the alternative, and name what each one buys:

| Destination | Reaches | Costs |
| --- | --- | --- |
| the owner's global file | every repository they open, themselves only | one copy, and nothing to keep in step |
| this repository's `AGENTS.md` | everyone who clones it, and any agent CI runs | a copy per repository, and a second copy in context for anyone who already has it globally |

Ask which of the two the owner wants, leading with the global file. Where they pick it, write the
text at the end of `~/.agents/AGENTS.md` on that yes, as step 5 of the skill says; never without it.

## Do not edit it

The wording is fixed. In particular, do not add model names, tiers, or a ladder of models — "one
step" has to stay correct as model lineups change, and naming one breaks that. Offer it as written or
not at all.

If the text is ever revised, the same change must do two things:

- append the outgoing wording to `retries-and-escalation.history.md`, newest first, exactly as it was offered;
- add scenarios for the **shape of that revision** and pass the gate against the new pair.

Where the owner picks this repository over their global file, place it at the end of their prose, outside the `buddy-agent-harness` managed region.
