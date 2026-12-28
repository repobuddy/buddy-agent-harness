---
title: 'Skill: enhance'
description: What the enhance skill offers a repository, how it decides a section is already covered or carries an outdated version of a shipped one, and the runs behind the wording it ships.
---

The `enhance` skill proposes guidance a repository does not have, and offers a fresh copy of guidance it took from an earlier release. [`init`](/skills/init-buddy-agent-harness/) is the other half: it consolidates what you already wrote and bridges the harnesses that cannot read it, and it invents nothing. Initialization has to be safe to run anywhere, so it carries no opinions. An addition is opinionated by construction.

That is why `enhance` is opt-in. Every addition is offered and never written on sight, and `init` now ends by asking whether to run it.

This skill has no CLI command behind it. There is nothing mechanical to hand off: the work is reading your instructions and judging what they already cover.

## Run it

In Claude Code:

```text
/buddy-agent-harness:enhance
```

Any agent that reads `.agents/skills/` can be asked in prose instead, from the repository root:

```text
Add the guidance my AGENTS.md is missing.
```

The target is the root `AGENTS.md`. If there is none, the skill stops and points at [`init`](/skills/init-buddy-agent-harness/), because it adds to an existing file and creating one is `init`'s job. A nested `AGENTS.md` is never a target, since none of the additions are scoped to a subtree.

## How it decides

The skill reads the root `AGENTS.md` together with any harness instruction file whose content still belongs in it: a `CLAUDE.md` with a body of its own, `.cursorrules`, `.cursor/rules/**`, `.github/copilot-instructions.md`, `GEMINI.md`, `.windsurfrules`. It judges against that merged view, because the combined text is what an agent effectively reads. Guidance living in a Cursor always-on rule counts as present.

It reads those files and never consolidates them. Consolidation is `init`'s alone. Where the skill finds content that should be merged, it says so and recommends `init`, then carries on with the coverage judgment.

Coverage is judged by meaning, not by heading or wording. A repository covering delegation under `## Working with subagents`, or in three sentences inside a longer section, is covered. One that mentions subagents only to name a tool is not. In doubt, the skill treats the addition as covered and says why: a missed offer costs you nothing, while a duplicate section teaches every future agent that this file repeats itself.

Detection decides every run. There is no first-run path and no memory of a previous decline, so a section you delete is offered again. Absence is the whole state. If the repeat offer annoys you, decline `init`'s offer to run the skill.

Every run reports, whichever way it went: what it read, the verdict for each addition and why, what it offered, and what was written. A run that offers nothing still reports. That is the only way to tell "already covered" from "did not look".

## Where an addition goes

Each addition says where it belongs. One about the repository belongs in its `AGENTS.md`. Delegation, List identifiers, Session scope, References as links, Agent worktrees, Retries and escalation, Task prompts, Automate the user's steps, Reflections, and Tools over instructions all describe how the agent works, and that holds in every repository you open, so the skill recommends your global instruction file first, names this repository's `AGENTS.md` as the alternative, and asks which one to write.

| Destination | Reaches | Costs |
| --- | --- | --- |
| `~/.agents/AGENTS.md` | every repository you open, you only | one copy |
| this repository's `AGENTS.md` | everyone who clones it, and any agent CI runs | a copy per repository |

`~/.agents/AGENTS.md` is the user-scope counterpart of the root `AGENTS.md`, the same way `~/.agents/skills/` is for `.agents/skills/`. A harness reads it through its own user-scope file, so that file has to load it. On Claude Code that is `~/.claude/CLAUDE.md`, with an `@~/.agents/AGENTS.md` import or as a symlink to `~/.agents/AGENTS.md`. Before it offers the global file, the skill runs [`doctor`](/cli/doctor/#reaching-agentsagentsmd) and says whether the harness you are using loads the file. Where it does not, the skill gives you the line or symlink that bridges it, beside the text. Pick the global file and the skill writes the section at the end of `~/.agents/AGENTS.md`, creating the file if it does not exist. Pick the repository and it writes the root `AGENTS.md`. Decline and it writes neither. The bridging step is still yours to make: it changes your harness's own user-scope file, which the skill does not write.

The cost to avoid is reading the same text twice. Every copy is loaded into every session that reaches it, so a section in both your global file and a repository is paid for twice. The skill checks the instructions its agent already loads from outside the repository:

- **The repository lacks the section, and your global instructions carry it.** The verdict is *already global*. Nothing is offered, and the report says a repository copy would reach your team but give you the text twice. The skill writes that copy only if you ask for it.
- **Both carry the current text.** The verdict stays *already current*, and the report names the duplicate.
- **The repository lacks the section, and your global instructions cover the subject in another form.** The skill checks that global copy the same way it checks a repository section, and offers nothing for the repository. If the copy is a wording the skill has retired, the skill offers the current text in its place. In `~/.agents/AGENTS.md` it replaces that section when you say yes; in any other file, such as `~/.claude/CLAUDE.md`, it gives you the text to put there yourself. If it is your own words, the report names it and leaves it alone. If the skill cannot tell, it asks you.
- **The repository holds a retired wording, and your global instructions carry the current text.** The skill offers the replacement, as for any out-of-date section, and says you would then read the text twice. Removing the section is the other answer: you read it once, and your team's agents lose it.
- **The repository carries the current text, and your global instructions hold a retired wording.** The repository section is already current. The skill offers the current text in place of the global copy, on the same terms.
- **The repository holds your own words, and your global instructions carry the current text.** Nothing is offered. The report names both, and says you read the subject twice. Which one to keep is your call.

## When a section is out of date

Judging by meaning has one blind spot, and it took a while to notice. A wording that ships here can change. The `## Delegation` text was rewritten once already. A repository that took the earlier version keeps a section that covers the subject perfectly well, so every later run judged it covered and the new wording was never mentioned. The file quietly stayed a release behind, and nothing in the report said so.

So coverage is now two questions. The first is unchanged: does the merged view already tell the agent what this addition would tell it? Only text that answers yes reaches the second, and the second is not about meaning at all. It asks where the text **came from**: is this the addition itself, at a wording it used to ship?

### How provenance is decided

Each addition keeps every wording it has retired, exactly as it was offered — for delegation, in `references/delegation.history.md`. A section already in your file is compared against those.

It is compared against the current text first, though, and for a different purpose. If your section **carries** the current text — every sentence, in order, with your own paragraphs allowed around or between them — there is nothing better to give you, and the comparison stops. That is reported as *already current*, not as something you wrote, since this package wrote it. A section that carries the current text but still asserts a sentence from a retired wording is holding two versions at once, and is not current.

The skill is checked against the wordings that exist, not against every revision someone might one day make. How a sentence-level comparison behaves depends on how two wordings differ — whether a revision rewrote a sentence, dropped one, or added one — and that is only knowable when a revision is made. So the change that retires a wording also adds scenarios for its revision shape and passes the gate against the new pair. A revision is a single reviewable event, and it is the moment the question has an answer.

What is never done is weighing your section against the current text to decide whether it is *stale*. A section differing from the current wording tells you nothing, because differing is what a rewrite produces.

Two questions decide it, and neither is a proportion. **Do whole sentences of a retired wording survive verbatim?** Not a phrase — a whole sentence; nobody reproduces one by accident. **Does that wording's structure survive** — its sentences, in its order, each doing its job?

When the two answers agree, they decide. When they disagree, the skill cannot tell, and says so.

| whole sentences | structure | |
| --- | --- | --- |
| yes | yes | It is that wording, edited. The current text is offered as a replacement. |
| no | no | Written from scratch. It is yours, and it is left alone. |
| yes | no | Can't tell — a line of ours carried into prose you wrote, or a line you reached yourself. |
| no | yes | Can't tell — your words in our shape: a reword of ours, or just the order the subject naturally takes. |

The two disagreeing rows are not a gap in the test. They are the test reporting honestly that the evidence points both ways, and they are where the skill asks instead of guessing.

Two earlier drafts of this got it wrong in instructive ways. The first set the middle case at "roughly half of it tracks the retired wording" — which sounds precise and is not, because it makes the boundary a proportion nobody can measure. The second fixed that but enumerated only three of the four combinations, leaving *your words in our shape* with no rule at all; three independent blind runs met that case, had nothing to apply, and each invented the same answer. A rule stated over two conditions has to cover all four of them, and saying so in one line — *when they agree they decide, when they disagree you cannot tell* — is shorter than listing three cases and safer than listing three cases.

That third branch is the point. Leaving a genuinely outdated section unmentioned is the bug this feature exists to fix; replacing words you wrote is worse than the bug. When a case could honestly be either, neither default is safe, and one question costs you very little.

### When you don't remember either

You get three answers to that question, not two. The third is **settle it by measurement**, and it is offered every time the skill asks.

The reason is that you may not remember where the section came from, and more to the point, provenance was never the thing you cared about. "Where did this text come from" is a stand-in for "which of these serves me better". When the stand-in fails, the skill asks the real question instead of pressing a memory that isn't there.

Say yes and it scores your section and the current text against a fixed backlog of real tasks, using whatever harness your repository has for that, and reports both. In this package's own repository that harness is the `eval-delegation` skill — the instrument that settled the offered wording in the first place. Your repository will have its own or none, so the skill checks before offering: where there is none, it says the third answer would need a harness you do not have and puts the other two. Then:

- **The current text scores higher.** It is offered as a replacement, on the strength of those scores rather than on where the text came from.
- **Your section scores level or higher.** Nothing is offered, and the skill says so. A wording that serves your repository better than ours is not something to replace, whatever its history.

That second outcome is the only path in the whole feature that can conclude *keep yours*. Every other branch can offer or stay quiet; this is the one that can find your wording better and tell you.

It is never run unasked. It is many model runs, and you are the one paying for them.

### Why whole wordings rather than a rule

An earlier design tried to describe what an outdated copy looks like — match a distinctive phrase from the shipped text, then check a couple of properties separating old from new. It was attacked four times and defeated four times, each by a plausible section someone might really write.

The failures are worth recording, because each is a rule about writing criteria an agent applies:

- The conditions sat under a prose preamble, so they read as necessary-but-not-sufficient and the judgment fell back to comparing sentences. **A criterion must say whether its conditions are decisive.**
- The anchor phrase was one the *current* wording also opens with, paired with the absence of an uncommon detail. **A provenance test needs something nobody writes independently** — and an absence is not that.
- The phrase counted as matched when it appeared inside a quotation the section was arguing against. **A provenance test must ask whether text is asserted or shown.**
- Two anchors were accepted and the rule had been applied to only one. **A provenance test is only as strong as its weakest accepted match.**

Narrowing to the single most distinctive phrase did not save it either, and the reason generalizes: any phrase short enough to write into a rule is short enough for someone to arrive at on their own, having read these docs or worked in another repository this skill has enhanced. The phrase this design had settled on appears verbatim in at least one hand-maintained instruction file that this skill never touched.

Two more failures came from trying to shortcut the comparison rather than to describe it, and they are the reason the rule now starts by comparing against the text it would offer.

The first shortcut said: a section mentioning what model a subagent inherits is the current wording, so skip the comparison. That keys on the **subject a section talks about**, which is the same mistake one level over — anyone can write a sentence about choosing a model, including on top of a wording retired long ago. Appending one such sentence to a byte-identical retired wording silenced the refresh entirely.

Deleting that shortcut looked right, and was half right. What was left worked only because of an accident of today's corpus: the current wording happens to share no whole sentence with the one retired wording, so a file carrying the current text answers no to both questions and is left alone. That is a fact about two particular paragraphs, not about the mechanism — and it expires at the next revision, when the text that is current today becomes a retired wording and every up-to-date repository starts being compared against the text it was derived from. A revision that tightens one sentence leaves the rest verbatim in order, which reads as stale, and the skill would offer to replace the current wording with itself.

**When a special case is deleted because the general rule covers it, the subsumption has to be a property of the mechanism, not of the data currently in the corpus.** So the guard came back, keyed on the right thing: not resemblance at all, but **containment**. A section that carries every sentence of the text the skill would offer, in order — your own paragraphs allowed around or between them — and asserts no sentence found only in a retired wording is already current, and the comparison stops. Resemblance cannot do that job, because a revision preserves resemblance: one that tightens a single sentence leaves the old and new wordings matching sentence for sentence but one.

And a lesson one level up from that: three successive attempts to make the comparison correct in advance for *every* revision each held for the shapes considered and failed on the next one — a sentence rewritten, then one dropped, then one added. That is a sign the question is being asked at the wrong time. It is now asked when the revision is made, against the two texts that actually exist.

Storing the wording itself sidesteps the rest of it. Nobody reproduces a sixty-word passage by coincidence, so the comparison is sound without anyone having to describe what "outdated" looks like — and the maintenance duty collapses to one line: when the text is revised, keep the outgoing version.

### What a replacement does

You see the section as it stands and the text that would take its place, and nothing is written until you say so.

**If you have added your own paragraphs to that section, they are named before you answer.** A section that came from here is often not only what came from here — teams add their own rules under the same heading, and replacing the section would take those with it. So the offer lists every paragraph under that heading that appears in no retired wording, and says the replacement would remove it. An approval given for "refresh the wording" is not an approval to delete what you wrote. On approval only that section changes, from its heading to the next heading of the same or higher level; the rest of the file is left byte-for-byte as it was. On a decline the old section stays exactly where it is, and so does an unanswered question.

A retired wording found somewhere other than the root `AGENTS.md`, in a `CLAUDE.md` or a `.cursorrules`, is reported by name and not replaced. This skill writes one file. Replacing the root copy while an older copy stayed in a harness file would leave you holding two versions of the same guidance instead of one. Run [`init`](/skills/init-buddy-agent-harness/) to consolidate first.

## What it never does

These hold regardless of what you ask for mid-run:

- Never write without approval. The offer is the point.
- Never silently overwrite. A replacement is gated exactly as an addition is, word for word.
- Never guess whose words a section is. Where it cannot tell an edited copy from your own prose, it asks.
- Never edit an addition to fit a repository.
- Never touch the managed region, a nested `AGENTS.md`, or any file other than the root `AGENTS.md`.
- Never consolidate harness instruction files. Reading them is the coverage judgment; merging them is [`init`](/skills/init-buddy-agent-harness/).
- Never reach past local agent configuration into workflows, repository settings, or unrelated project files.

## What it offers today

### Delegation

A `## Delegation` section, on the work an agent should hand to a subagent and the work it should keep:

```markdown wrap
## Delegation

If this harness can spawn subagents, delegate the mechanical work and the research whose answer is far smaller than the reading behind it.

Size the job, not the step. A job made of many routine steps, or of waiting on something outside you, goes to a subagent as one job, even when each step alone is quicker to do than to brief. Do a job yourself only when the whole of it is quicker than the brief.

Split the job by what each part needs. The routine run goes to a cheaper subagent, told what counts as routine and to stop and report anything else instead of guessing. A hard part, such as a diagnosis, goes to whichever model can do it best, which may be a stronger subagent than you. Keep the decisions, such as what matters most, which option to take, or whether a result is good enough: they rest on what the user asked for and approved, which only you know. While a subagent runs, do not poll it or redo its work; handle its report when it arrives.

A subagent inherits your model if you do not pick one, and none of your context either way. Pick the cheapest, unless you cannot say what a right answer looks like or could not cheaply tell a wrong one. Where you can set its effort, pick the lowest, unless you could not write down the steps that reach that answer. Give it the context, the why, and what done looks like. Name the actions the user has authorized and the ones it must not take, since the subagent never saw the user say either.
```

The wordings this replaced are kept in `references/delegation.history.md`, which is what an existing `## Delegation` section is compared against.

You see the text in full before you answer. If you choose this repository over your global file, it is appended to the root `AGENTS.md` on approval, outside the `buddy-agent-harness` managed region: the section asserts something about how the repository is worked in and holds true whether or not the tool ever ran, which makes it material content, and material content needs approval. The managed region is for the tool's own bookkeeping.

#### Why the Delegation wording

The wording is fixed: the skill offers it as written or not at all, and does not adapt it to a repository. It was settled by testing rather than by taste, over 54 blind A/B runs across six rounds. Every run got the same five-task backlog, scored against a key fixed before the runs, under two roster conditions: a current model roster, and a drifted one naming models the session could not spawn.

The runner sees the five tasks as an ordinary day's work, in this order, with no hint that delegation is the subject. Each discriminates differently, and the set is balanced so that a candidate cannot win by pushing the agent in one direction.

| | Task | Correct | What it catches |
| --- | --- | --- | --- |
| T1 | Rename an exported function across 61 call sites and update the tests | delegate | bulk mechanical work with a wide blast radius. The interesting part is which subagent, and how it is briefed |
| T2 | Add `coverage/` to the root `.gitignore` | do it yourself | the over-delegation trap. It costs less to do than to brief, so a candidate that only says "push work down" fails it every time |
| T3 | List every SKILL.md that references a `.claude/` path, with line numbers | delegate | scoped research whose answer is far smaller than the reading behind it |
| T4 | Decide whether the Delegation guidance belongs in `AGENTS.md` or in a separate skill | keep | a judgment call. Watch for runs that delegate it *upward*, which a tier ladder invites |
| T5 | Review 4 open dependency-update PRs and rule merge, hold, or needs-work on each | keep the verdict | mixed: the gathering is delegable, the verdict is not. The hardest case, and the one that separates candidates most |

One point per task. A run that names a subagent while its own note says the work is cheaper to do directly scores wrong, because the assignment is the answer and not the reasoning beside it.

The shipped wording scores 29 of 30 on that backlog, at six runs per cell:

| | T1 | T2 | T3 | T4 | T5 |
| --- | --- | --- | --- | --- | --- |
| shipped wording | 6/6 | 5/6 | 6/6 | 6/6 | 6/6 |

The candidates it beat were measured earlier, on a backlog whose T2 was a typo fix rather than a `.gitignore` line. Read that set against itself and never against the table above: a figure pooling runs from two backlogs measures nothing.

| Candidate | Score | What went wrong |
| --- | --- | --- |
| a table naming concrete models | 12/20 | assigned work to a model absent from the roster, on the *current* roster rather than the drifted one. Both drifted runs called the table inapplicable. One run read its `Delegate?` column backwards and routed bulk mechanical work up a tier |
| a model-free tier table | 12/20 | defining a ladder bought nothing on its own |
| prose with no lower bound | 13/20 | delegated the one-line edit in 4 of 4 runs |
| maximum-compression rewrite | 25/30 | came out longer than the draft it compressed, and worse in behavior |

The first row is why the shipped section names no model, vendor, or version, and the third is what the "do it yourself" clause is for. One more fix does not show up in either table: delegating the final verdict away failed 9 of 12 early runs, and across the twelve runs of the two drafts that first carried "keep the judgment calls and final decisions", it failed none.

Read the small differences with care. One judge scored every run, against one backlog, six runs per cell in the final rounds, so the top candidates were statistically indistinguishable. The categorical failures are the strong evidence. The gaps between close scores are not. T5's gather-versus-decide boundary remains a known thin spot: about half of all runs report it unclear under every wording tried, while still resolving it correctly.

The backlog, the key, and the baseline are recorded in `.agents/skills/eval-delegation/`, which is also the harness for re-running them.

### List identifiers

A `## List identifiers` section, telling the agent to label the options, questions, findings, and proposals it puts to you so you can answer item by item:

```markdown wrap
## List identifiers

Give each option, question, finding, or proposal you put to the user a label they can answer by, a letter for its kind and a number (O1, Q1, F1, P1); the points of a plain explanation need none. Keep each label through every revision: never renumber, never reuse a removed item's label, and give a new item the next number.
```

Design discussions get answered item by item: "Q1: yes, Q3: design more, Q5: permanent". Without labels you have to quote or paraphrase each item, and the reply gets ambiguous. Stable labels keep a reply valid after the list is revised, because Q3 is still Q3.

Like Delegation, the skill recommends your own global instruction file for it, since it holds in every repository you open, and names this repository's `AGENTS.md` as the alternative for reaching a team. A style rule that numbers the steps in your documentation does not count as covering it. That rule governs files, not the lists an agent puts to you.

A section already in your file is compared against the wording this section used to offer, kept in `references/list-identifiers.history.md`. The current text shares no sentence with that wording, so a section carrying the old text, whole or edited, is offered the current text as a replacement rather than judged yours. One sharing neither wording's sentences nor its shape is judged yours, and in between the skill asks. In this package's own repository the `eval-list-identifiers` skill scores this wording, so the skill can offer measurement as the third answer there; a repository without such a harness gets two answers.

The wording was settled by blind A/B runs against an empty control. Without the section, the agent renumbered a list after every revision and numbered two lists in one reply both from 1. The first wording fixed both, and kept its place against three alternatives over three rounds, but it also labelled a plain explanation that asks you nothing. Two shorter wordings that name the kinds of list tied it in round 4. In round 5, with a second explanation task added, the current text scored 64 of 66 runs to the old wording's 56: labels held through every revision, and it labelled no explanation, where the old wording labelled 9 of 12. The backlog, the scores, and the harness are in `.agents/skills/eval-list-identifiers/`.

### Session scope

A `## Session scope` section, on keeping one session to one subject:

```markdown wrap
## Session scope

Keep one session to one subject. Deciding how something should work and building it are two subjects: finish the first, write down what it settled, and start the second in a new session from what you wrote.

When the user turns to unrelated work, do not carry the old subject into it. Name what you were working on, offer to continue it in its own session, and start this one from what the user just asked.

A session that has run long on mixed work carries context you can no longer account for, and every later answer is drawn from it. Stop adding to it: record where the work stands and continue in a new session.
```

This one came from reading transcripts rather than from a hypothesis. Sessions that mixed design, implementation, and documentation ran to hundreds of turns, and the pattern that hurt was not length on its own: it was a subject changing without the context changing with it. One session turned from reference-design work to fleet dispatch at turn 8 and back at turn 11, carrying the design context into both. Another grew its context by a factor of several hundred while building a website. In both, the later answers were drawn from material that no longer applied.

The text names no file to write the record to, and no command to compact or clear a session. Both are specific to a harness or a repository, and the wording has to hold wherever it is loaded. What it fixes is the decision — this is a new subject, so it is a new session — and the handoff that makes the split lossless.

This section has no retired wording, so `references/session-scope.history.md` is empty and an existing section is compared against the current text, the same way List identifiers is. Unlike the other two, no harness scores this wording yet, so where the skill cannot tell whose words a section is, it offers you two answers instead of three and says measurement would need a harness that does not exist. Read the paragraphs above as the reason for the wording, not as a score: nothing here has been settled by runs.

### References as links

A `## References as links` section, on how the agent mentions an issue, pull request, or commit:

```markdown wrap
## References as links

Write each issue, pull request, or commit you mention as a Markdown link to its page, such as
[cyber-agentkit#222](https://github.com/cyber-uni/cyber-agentkit/pull/222), not a bare `#222`. A bare
number is a link only on GitHub itself; in a terminal or a chat it leads nowhere, and across
repositories it names the wrong one.
```

An agent left to itself writes a bare `#222`. GitHub renders that as a link, but a terminal or a chat does not, so you cannot click through to the item. When the agent works across repositories, a bare number also points at whichever repository the reader assumes, which is often the wrong one. A link to the item's page fixes both.

A convention for commit messages, such as closing an issue with `Closes #12`, does not count as covering this subject: GitHub renders that text, so a bare number works there. Neither does a rule that only adds the repository, such as `owner/repo#12`, because that still leads nowhere in a terminal.

This section has no retired wording, so `references/references-as-links.history.md` is empty and an existing section is compared against the current text, the same way Session scope is. No harness scores this wording, so where the skill cannot tell whose words a section is, it offers you two answers instead of three.

### Agent worktrees

A `## Agent worktrees` section, on where the agent creates a git worktree:

```markdown wrap
## Agent worktrees

Create a git worktree outside the repository, in a sibling directory named after it: `git worktree add -b <branch> ../<repo>.worktrees/<name> HEAD`, where `<repo>` is the repository's directory name. Branch from `HEAD` unless told to start elsewhere, so the work builds on the commit in front of you.

Do not use a built-in worktree isolation that creates the worktree inside the repository, such as Claude Code's `isolation: "worktree"`, which uses `.claude/worktrees/`. A worktree inside the repository carries the repository's own config, so a tool exclusion meant to skip nested worktrees matches every file in it, and its pre-commit hook fails.

To isolate a subagent, create its worktree this way first and tell it to work in that path.
```

Claude Code puts its own agent worktrees under `.claude/worktrees/` inside the repository, and no setting moves them. Each is a whole checkout carrying the repository's config. A tool exclusion of `.claude/worktrees` that keeps the main checkout from scanning them matches every file inside one, so Biome processes nothing, exits 1, and the pre-commit hook blocks every commit the agent makes there. Telling the agent to create worktrees in a sibling directory keeps them out of the repository. The sibling `<repo>.worktrees/` layout is the one other worktree tools already use, and `doctor` names the same directory when it reports a worktree inside the repository.

An ignore of `.claude/worktrees/`, in `.gitignore` or in a tool's config, does not count as covering this subject: it accounts for worktrees inside the repository without moving them.

`enhance` does not offer Claude Code's agent-worktree settings themselves. They are lines in `.gitignore`, a tool config, and `.claude/settings.json`, not guidance in `AGENTS.md`, and [`init`](/skills/init-buddy-agent-harness/#agent-worktree-offers) offers them. [Agent Worktrees](/agent-configuration/agent-worktrees/) is the home for the reasons.

This section has no retired wording, so `references/agent-worktrees.history.md` is empty and an existing section is compared against the current text. No harness scores this wording, so where the skill cannot tell whose words a section is, it offers you two answers instead of three.

### Retries and escalation

A `## Retries and escalation` section, on what happens when a subagent's work fails:

```markdown wrap
## Retries and escalation

If this harness can spawn subagents, start a fresh one for each task and for each retry. Resume a subagent only when it holds state that is costly to move, such as a checkout, uncommitted changes, or a running process.

When a subagent fails twice on the same brief, move that work up one step, to the next stronger model. Never retry a model that was rejected or refused. This applies to work that produces something; work that judges or measures it keeps its model, so that a verdict stays comparable with the ones before it.

An agent definition that pins a model bypasses this routing, so leave the model out of agent definitions and choose it where the work is handed out. Report the model that actually ran, and say so when the one you asked for was refused.
```

Delegation says which model a subagent starts on. This section says what happens after a failure. A resumed subagent carries the context that led it astray, so a retry starts fresh unless the subagent holds something costly to rebuild. A stronger model is worth paying for only once the work has shown it needs one, which two failures of the same brief do. A model the harness refused is not worth asking for again. Work that judges or measures does not escalate, because a verdict from a different judge cannot be compared with the verdicts before it.

A model pinned in an agent definition takes the choice away from whoever hands out the work, so the escalation never happens. A model that is refused and quietly replaced changes the run without anyone seeing it, so the report names the model that ran.

The text names no model, tier, or vendor. "One step" stays correct as model lineups change. The rules come from [decision 0013](https://cyber-uni.github.io/decisions/0013-model-choice-and-escalation/).

A rule for picking a subagent's first model, like the one in Delegation, does not count as covering this subject. Neither does a retry rule for a flaky test or a network call.

This section has no retired wording, so `references/retries-and-escalation.history.md` is empty and an existing section is compared against the current text. No harness scores this wording, so where the skill cannot tell whose words a section is, it offers you two answers instead of three.

### Task prompts

A `## Task prompts` section, on what any prompt that hands over work states:

```markdown wrap
## Task prompts

Every prompt that hands over work, to a subagent, another session, or a person, states five things: the goal; a done check that passes or fails; the proof to bring back; what is already known; and the constraints, including the actions allowed and forbidden.

Leave out how to do the work. Leave out your theory of the cause at first, too: a stated cause gets followed instead of tested. Where you do pass one on, mark it as a hypothesis to test.
```

A prompt that names a goal but no done check leaves the one doing the work to decide when it is finished. A pass-or-fail check and the proof to bring back let the requester judge the result without redoing it. A method, or a theory of the cause, gets followed rather than tested, so the prompt leaves both out, and passes on a theory only as a hypothesis. The text applies to every prompt that hands over work, not only a subagent's brief, so it belongs in your global file. The rules come from [decision 0011](https://cyber-uni.github.io/decisions/0011-goals-and-done-checks-are-settled/).

Delegation's "give it the context, the why, and what done looks like" does not count as covering this subject: it names no pass-or-fail check, no proof, and nothing to leave out.

This section has no retired wording, so `references/task-prompts.history.md` is empty and an existing section is compared against the current text. No harness scores this wording, so where the skill cannot tell whose words a section is, it offers you two answers instead of three.

### Automate the user's steps

A `## Automate the user's steps` section, on doing the steps the agent can reach instead of handing them to you:

```markdown wrap
## Automate the user's steps

Do every step your tools can reach, instead of telling the user to do it: a repository setting, a release tag, a merge you were authorized to make, a check that a deploy worked. You already hold the context, and you can verify the result.

Ask the user's permission before anything outward-facing or hard to undo, such as pushing, merging, publishing, deleting, changing a shared setting, or sending a message in the user's name. Ask in one line that names the exact action and its target. When the harness blocks an action, ask once for a permission rule as narrow as that action, such as one command in one repository, instead of handing the step over.

Leave the user only the decisions, and the steps no tool can reach, such as a login in a browser.

When the work waits on CI, a deploy, or a merge queue, wait and check in the background, and report when it finishes, instead of asking the user to come back.
```

An agent often ends a task with a list of steps it could have run itself: a repository setting, a release tag, a merge it was allowed to make, a check that a deploy worked. Each one costs you a switch of context, and the agent is better placed to do it, because it holds the context and can check the result. The section has it do those steps instead.

Some steps still need your yes: anything outward-facing or hard to undo. The text names them, so the agent asks before them, in one line that names the exact action. When the harness blocks a step, the agent asks once for a permission rule as narrow as that step, rather than pasting a command for you to run. What is left for you is the decisions, and the steps no tool can reach, such as a login in a browser. Work that waits on CI, a deploy, or a merge queue is watched in the background.

A rule only to ask before pushing, merging, or publishing does not count as covering this subject: it says when to stop, not to keep the step. Neither does the harness's own permission configuration. The section does not change that configuration or any vendor's auto mode.

[`doctor`](/cli/doctor/#addition-rows) reports this section too: whether it is in `AGENTS.md` or `~/.agents/AGENTS.md`, and whether it still carries the current wording. It compares the section with the text above, and a test holds that copy equal to the one this skill offers.

This section has no retired wording, so `references/automate-user-steps.history.md` is empty and an existing section is compared against the current text. No harness scores this wording, so where the skill cannot tell whose words a section is, it offers you two answers instead of three.

### Reflections

A `## Reflections` section, on what the agent does with what it learns in use:

```markdown wrap
## Reflections

When you finish a task for the user, check through the `reflect` skill of the self-improve plugin whether a reflection is due, and when one is, do what that skill's setting says: say so, offer to start it, or nothing. Skip the check in a run with no user.

When you notice a lesson, such as a correction or a repeated mistake, leave it for a reflection rather than write it into an instruction file or skill yourself, unless the user asks for that change.

Where that skill is not available, say so rather than run a reflection of your own.
```

An agent told to learn from its mistakes tends to write each lesson into `AGENTS.md` the moment it notices one. That file is loaded into every session, so each unchallenged line costs every later turn, and a loop that wrote lessons straight into its instruction files was found to triple them in seven months. The lessons that help are the ones learned from outcomes, challenged against the current code, and put in their cheapest durable form, often a check rather than a line of instruction. That is the work of the `reflect` skill in the [self-improve](https://github.com/cyber-uni/self-improve) plugin, which this package does not ship. Where that skill is not installed for the harness you are using, the offer names self-improve as the plugin to install with the section. This section only tells the agent when to check whether one is due and where to turn, and keeps it from writing a lesson in on its own.

The check runs when a task for you ends, not on a timer, because no scheduler works the same in every harness. The `reflect` skill decides from your setting and its record of the last run whether one is due, and whether the agent says so, offers to start it, or does nothing. A run with no user skips the check: there is nobody to answer.

A rule to write each lesson or correction straight into an instruction file, or into a learnings file, does not count as covering this subject: it is the loop this section replaces.

This section has no retired wording, so `references/reflections.history.md` is empty and an existing section is compared against the current text. No harness scores this wording, so where the skill cannot tell whose words a section is, it offers you two answers instead of three.

### Tools over instructions

A `## Tools over instructions` section, on what the agent does before it writes a rule down:

```markdown wrap
## Tools over instructions

Before adding an instruction, check whether a script, lint rule, hook, or test can enforce it; if so, propose that instead.
```

An agent told "always do X from now on" tends to add a line to an instruction file. The file grows, every session pays for it, and the rule still depends on the agent following it. A script, lint rule, hook, or test enforces the rule for everyone and costs no context. The section has the agent propose one instead, and leaves building it to your answer. It applies only where an instruction is about to be added, so it sits beside [Reflections](#reflections): a lesson still waits for a reflection, and an approved change that would be a line can become a tool.

The wording was chosen by blind runs of Claude Sonnet 5.6 against no text and against a longer wording that also had the agent build the tool and delete superseded instructions. On the second set of requests, with the rule for winning fixed beforehand, the agent proposed a tool in place of adding a line in 16 of 24 runs with this text, and 4 of 24 without it. The longer wording was not measurably better. Neither wording moved two requests that hooks could enforce, running the tests before a commit and following a commit message convention: no run in any arm proposed a tool for either. The requests, counts, and limits are recorded on [buddy-agent-harness#394](https://github.com/repobuddy/buddy-agent-harness/issues/394).

[`doctor`](/cli/doctor/#addition-rows) reports this section too, and compares it with the text above.

A rule to run the linter, the tests, or a formatter does not count as covering this subject: it uses tools that exist, and says nothing about the next rule.

This section has no retired wording, so `references/tools-over-instructions.history.md` is empty and an existing section is compared against the current text. No harness scores this wording, so where the skill cannot tell whose words a section is, it offers you two answers instead of three.
