/** An `AGENTS.md` section the `enhance` skill offers, as `doctor` needs it to tell whether it is current. */
export type Addition = {
	/** The name a report row carries, the addition's reference file name in the `enhance` skill. */
	name: string
	/** The section's `##` heading, without the hashes. */
	heading: string
	/** The text `enhance` offers now, heading included, as in its reference file. */
	current: string
	/** Every wording the addition has retired, newest first, as in its `.history.md` file. */
	retired: readonly string[]
}

/** Held equal to `skills/enhance/references/automate-user-steps.md` by a test. */
export const automateUserSteps: Addition = {
	name: 'automate-user-steps',
	heading: "Automate the user's steps",
	current: `## Automate the user's steps

Do every step your tools can reach, instead of telling the user to do it: a repository setting, a release tag, a merge you were authorized to make, a check that a deploy worked. You already hold the context, and you can verify the result.

Ask the user's permission before anything outward-facing or hard to undo, such as pushing, merging, publishing, deleting, changing a shared setting, or sending a message in the user's name. Ask in one line that names the exact action and its target. When the harness blocks an action, ask once for a permission rule as narrow as that action, such as one command in one repository, instead of handing the step over.

Leave the user only the decisions, and the steps no tool can reach, such as a login in a browser.

When the work waits on CI, a deploy, or a merge queue, wait and check in the background, and report when it finishes, instead of asking the user to come back.`,
	retired: [],
}

/** Held equal to `skills/enhance/references/tools-over-instructions.md` by a test. */
export const toolsOverInstructions: Addition = {
	name: 'tools-over-instructions',
	heading: 'Tools over instructions',
	current: `## Tools over instructions

Before adding an instruction, check whether a script, lint rule, hook, or test can enforce it; if so, propose that instead.`,
	retired: [],
}

/** The additions `doctor` reports on. The others are judged by the `enhance` skill alone. */
export const reportedAdditions: readonly Addition[] = [automateUserSteps, toolsOverInstructions]
