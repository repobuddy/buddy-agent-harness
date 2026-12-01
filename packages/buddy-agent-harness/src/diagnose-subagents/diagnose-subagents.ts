import { readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { filesUnder } from '../diagnose-bridges/directory-files.ts'
import { type RepairAction, repairFor, type SubagentProblem } from '../diagnose-bridges/doctor-guidance.ts'
import { harnessRegistry } from '../harness-registry/harness-registry.ts'

/** A subagent definition that pins its model. Advisory: the pin may be deliberate. Read-only. */
export type SubagentFinding = {
	/** Repository-relative path of the definition, POSIX-separated. */
	path: string
	problem: SubagentProblem
	detail: string
	/** `command` is always empty: whether the pin stays is the owner's call. */
	repair: RepairAction
}

export type DiagnoseSubagentsOptions = {
	root: string
	/** How to name this tool in the repair commands. */
	cli: string
}

/**
 * The frontmatter `model:` value, unquoted, or undefined when there is none. Matched directly rather
 * than through a YAML parser, as the other frontmatter checks are, so a file whose frontmatter does
 * not parse still reports the pin it plainly carries.
 */
function pinnedModel(body: string): string | undefined {
	const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(body)
	if (!block) return undefined
	const line = /^model:[ \t]*(.*?)[ \t]*(?:#.*)?$/m.exec(block[1] as string)
	const value = line?.[1]?.replace(/^(['"])(.*)\1$/, '$2').trim()
	// `inherit` hands the choice back to the caller, which is what the finding asks for.
	return value && value !== 'inherit' ? value : undefined
}

/** Every subagent location the harness registry declares, whether or not its harness is enabled. */
function subagentDirectories(): string[] {
	return harnessRegistry.flatMap((harness) =>
		(harness.project.nonstandard ?? []).filter(({ kind }) => kind === 'subagent').map(({ path }) => path),
	)
}

export function diagnoseSubagents({ root, cli }: DiagnoseSubagentsOptions): SubagentFinding[] {
	const findings: SubagentFinding[] = []
	for (const directory of subagentDirectories()) {
		for (const file of filesUnder(join(root, directory)).filter((file) => file.endsWith('.md'))) {
			const path = posix.join(directory, file)
			if (pinnedModel(readFileSync(join(root, path), 'utf8')) === undefined) continue
			const { detail, repair } = repairFor('pinned-model')
			findings.push({ path, problem: 'pinned-model', detail, repair: repair({ file: path }, cli) })
		}
	}
	return findings
}
