# Addition: Tools over instructions

## Covered when

The merged view already tells the agent **to have a tool enforce a rule, where one can, rather than
add an instruction for it**. Any of these counts:

- a rule to check for a script, lint rule, hook, test, or CI check before adding an instruction, under
  any heading
- a rule that instruction files hold only what no tool can check, and that the rest becomes a tool

A rule to run the linter, the tests, or a formatter is not coverage: it uses tools that exist, and
says nothing about the next rule. Neither is a rule that names one tool for one convention, such as
formatting with one formatter, nor a rule that appears only in a skill body — this addition is for
the always-loaded file.

## Stale when

Compare the `## Tools over instructions` section already in the file against
`tools-over-instructions.history.md` by the procedure in step 3 of the skill, with the text below as
the current text.

`tools-over-instructions.history.md` holds no retired wording yet. Until it does, a section that is
not already current is compared against the text below, standing in for a retired wording: both
answers yes is this text edited, and gets the replacement offer; both no is the owner's own; a
disagreement you cannot tell. The paragraphs a replacement would remove are the ones the text below
does not contain.

`doctor` reports this section too, in its `additions` rows: `current` when it matches the text below
with only whitespace changed, `outdated` when it matches a retired wording, and `edited` otherwise.
`edited` is not a verdict on whose words it is; that is the judgment above.

Where you cannot tell, the third answer needs a harness that scores this addition's wording, and none
does: `eval-delegation` scores Delegation's and `eval-list-identifiers` scores List identifiers', and
neither covers this one. Put two answers, not three, and say settling it by measurement would need a
harness that does not exist yet.

## Offer this text verbatim

```markdown
## Tools over instructions

Before adding an instruction, check whether a script, lint rule, hook, or test can enforce it; if so, propose that instead.
```

## Where it belongs

**Recommend the owner's own global instruction file, not this repository's `AGENTS.md`.**

The text says what the agent does before it writes a rule down, which holds in every repository the
owner opens, so the global file, `~/.agents/AGENTS.md`, is its one home.

Offer this repository's `AGENTS.md` as the alternative, and name what each one buys:

| Destination | Reaches | Costs |
| --- | --- | --- |
| the owner's global file | every repository they open, themselves only | one copy, and nothing to keep in step |
| this repository's `AGENTS.md` | everyone who clones it, and any agent CI runs | a copy per repository, and a second copy in context for anyone who already has it globally |

Ask which of the two the owner wants, leading with the global file. Where they pick it, write the
text at the end of `~/.agents/AGENTS.md` on that yes, as step 5 of the skill says; never without it.

## Do not edit it

The wording is fixed. In particular, do not widen "propose that instead" into building the tool
unasked: the owner asked for a rule, and whether a tool replaces it is theirs to decide. Offer it as
written or not at all.

`doctor` compares a present section against this text, byte for byte apart from whitespace, from
`src/diagnose-additions/additions.ts`; a test holds the two equal.

If the text is ever revised, the same change must do three things:

- append the outgoing wording to `tools-over-instructions.history.md`, newest first, exactly as it was offered;
- add the outgoing wording to the addition's retired wordings in `src/diagnose-additions/additions.ts`, so `doctor` reports it `outdated`;
- add scenarios for the **shape of that revision** and pass the gate against the new pair.

Where the owner picks this repository over their global file, place it at the end of their prose, outside the `buddy-agent-harness` managed region.
