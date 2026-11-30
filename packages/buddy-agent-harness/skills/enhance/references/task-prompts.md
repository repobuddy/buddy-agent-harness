# Addition: Task prompts

## Covered when

The merged view already tells the agent **what a prompt that hands over work must state, including a
done check that passes or fails**. Any of these counts:

- a list of what every task prompt or brief states, when it includes the goal and a pass-or-fail done check, under any heading
- a rule that a prompt states the outcome and leaves the method to the one doing the work, paired with a done check

A rule to give a subagent "the context, the why, and what done looks like" is not coverage: it names
no done check that passes or fails, no proof to bring back, and nothing to leave out. The Delegation
addition carries that rule. Neither is a template for issues or pull requests, nor a rule that
appears only in a skill body — this addition is for the always-loaded file.

## Stale when

Compare the `## Task prompts` section already in the file against `task-prompts.history.md` by the
procedure in step 3 of the skill, with the text below as the current text.

`task-prompts.history.md` holds no retired wording yet. Until it does, a section that is not already
current is compared against the text below, standing in for a retired wording: both answers yes is
this text edited, and gets the replacement offer; both no is the owner's own; a disagreement you
cannot tell. The paragraphs a replacement would remove are the ones the text below does not contain.

A section that lists the five elements in another order is still this text edited when its sentences
survive.

Where you cannot tell, the third answer needs a harness that scores this addition's wording, and none
does: `eval-delegation` scores Delegation's and `eval-list-identifiers` scores List identifiers', and
neither covers this one. Put two answers, not three, and say settling it by measurement would need a
harness that does not exist yet.

## Offer this text verbatim

```markdown
## Task prompts

Every prompt that hands over work, to a subagent, another session, or a person, states five things: the goal; a done check that passes or fails; the proof to bring back; what is already known; and the constraints, including the actions allowed and forbidden.

Leave out how to do the work. Leave out your theory of the cause at first, too: a stated cause gets followed instead of tested. Where you do pass one on, mark it as a hypothesis to test.
```

## Where it belongs

**Recommend the owner's own global instruction file, not this repository's `AGENTS.md`.**

The text says how the agent writes any prompt that hands over work, not only a subagent's brief, and
that holds in every repository the owner opens, so the global file, `~/.agents/AGENTS.md`, is its one
home.

Offer this repository's `AGENTS.md` as the alternative, and name what each one buys:

| Destination | Reaches | Costs |
| --- | --- | --- |
| the owner's global file | every repository they open, themselves only | one copy, and nothing to keep in step |
| this repository's `AGENTS.md` | everyone who clones it, and any agent CI runs | a copy per repository, and a second copy in context for anyone who already has it globally |

Ask which of the two the owner wants, leading with the global file. Where they pick it, write the
text at the end of `~/.agents/AGENTS.md` on that yes, as step 5 of the skill says; never without it.

## Do not edit it

The wording is fixed. In particular, do not drop an element or add a method section to fit one
repository: the five elements are what make a prompt checkable, and a prescribed method is what the
text tells the agent to leave out. Offer it as written or not at all.

If the text is ever revised, the same change must do two things:

- append the outgoing wording to `task-prompts.history.md`, newest first, exactly as it was offered;
- add scenarios for the **shape of that revision** and pass the gate against the new pair.

Where the owner picks this repository over their global file, place it at the end of their prose, outside the `buddy-agent-harness` managed region.
