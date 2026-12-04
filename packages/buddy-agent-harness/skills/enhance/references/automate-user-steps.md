# Addition: Automate the user's steps

## Covered when

The merged view already tells the agent **to do the steps its tools can reach instead of handing them
to the user, and to ask permission rather than hand a step over**. Any of these counts:

- a rule to run every step the agent can reach itself, paired with asking permission in place of handing the step to the user, under any heading
- a rule that leaves the user only decisions and the steps no tool can reach

A rule only to ask before pushing, merging, or publishing is not coverage: it says when to stop, not
to keep the step instead of handing it over. Neither is the harness's own permission configuration,
such as an allow list in a settings file, nor a rule that appears only in a skill body — this addition
is for the always-loaded file.

## Stale when

Compare the `## Automate the user's steps` section already in the file against
`automate-user-steps.history.md` by the procedure in step 3 of the skill, with the text below as the
current text.

`automate-user-steps.history.md` holds no retired wording yet. Until it does, a section that is not
already current is compared against the text below, standing in for a retired wording: both answers
yes is this text edited, and gets the replacement offer; both no is the owner's own; a disagreement
you cannot tell. The paragraphs a replacement would remove are the ones the text below does not
contain.

`doctor` reports this section too, in its `additions` rows: `current` when it matches the text below
with only whitespace changed, `outdated` when it matches a retired wording, and `edited` otherwise.
`edited` is not a verdict on whose words it is; that is the judgment above.

Where you cannot tell, the third answer needs a harness that scores this addition's wording, and none
does: `eval-delegation` scores Delegation's and `eval-list-identifiers` scores List identifiers', and
neither covers this one. Put two answers, not three, and say settling it by measurement would need a
harness that does not exist yet.

## Offer this text verbatim

```markdown
## Automate the user's steps

Do every step your tools can reach, instead of telling the user to do it: a repository setting, a release tag, a merge you were authorized to make, a check that a deploy worked. You already hold the context, and you can verify the result.

Ask the user's permission before anything outward-facing or hard to undo, such as pushing, merging, publishing, deleting, changing a shared setting, or sending a message in the user's name. Ask in one line that names the exact action and its target. When the harness blocks an action, ask once for a permission rule as narrow as that action, such as one command in one repository, instead of handing the step over.

Leave the user only the decisions, and the steps no tool can reach, such as a login in a browser.

When the work waits on CI, a deploy, or a merge queue, wait and check in the background, and report when it finishes, instead of asking the user to come back.
```

## Where it belongs

**Recommend the owner's own global instruction file, not this repository's `AGENTS.md`.**

The text says how the agent finishes any task, and that holds in every repository the owner opens,
so the global file, `~/.agents/AGENTS.md`, is its one home.

Offer this repository's `AGENTS.md` as the alternative, and name what each one buys:

| Destination | Reaches | Costs |
| --- | --- | --- |
| the owner's global file | every repository they open, themselves only | one copy, and nothing to keep in step |
| this repository's `AGENTS.md` | everyone who clones it, and any agent CI runs | a copy per repository, and a second copy in context for anyone who already has it globally |

Ask which of the two the owner wants, leading with the global file. Where they pick it, write the
text at the end of `~/.agents/AGENTS.md` on that yes, as step 5 of the skill says; never without it.

## Do not edit it

The wording is fixed. In particular, do not drop the list of actions that still need permission, and
do not widen "a permission rule as narrow as that action" to fit one repository: the list is what
keeps an outward-facing step from running unasked, and a broad rule is what the text tells the agent
not to ask for. Offer it as written or not at all.

`doctor` compares a present section against this text, byte for byte apart from whitespace, from
`src/diagnose-additions/additions.ts`; a test holds the two equal.

If the text is ever revised, the same change must do three things:

- append the outgoing wording to `automate-user-steps.history.md`, newest first, exactly as it was offered;
- add the outgoing wording to the addition's retired wordings in `src/diagnose-additions/additions.ts`, so `doctor` reports it `outdated`;
- add scenarios for the **shape of that revision** and pass the gate against the new pair.

Where the owner picks this repository over their global file, place it at the end of their prose, outside the `buddy-agent-harness` managed region.
