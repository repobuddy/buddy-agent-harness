import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { BridgeFinding } from '../diagnose-bridges/diagnose-bridges.ts'
import { repairFor } from '../diagnose-bridges/doctor-guidance.ts'
import { globalInstructions } from '../harness-registry/harness-registry.ts'
import { type Addition, reportedAdditions } from './additions.ts'

/**
 * `current`: the offered text, with only whitespace changed; `outdated`: a wording the addition has
 * retired; `edited`: neither, which may be the owner's own words, so it is reported and not flagged;
 * `missing`: in neither instruction file.
 */
export type AdditionStatus = 'current' | 'outdated' | 'edited' | 'missing'

export type AdditionReport = {
	addition: string
	/** `AGENTS.md` or `~/.agents/AGENTS.md`; empty when the section is in neither. */
	path: string
	status: AdditionStatus
}

export type DiagnoseAdditionsOptions = {
	root: string
	home: string
	cli: string
	/** Defaults to every addition `doctor` reports on; a test passes one with retired wordings. */
	additions?: readonly Addition[]
}

/** Compared with only whitespace and the apostrophe's form normalized, as a pasted section differs. */
function normalize(text: string): string {
	return text.replaceAll('’', "'").replace(/\s+/g, ' ').trim()
}

/** The section under `heading`, up to the next heading of the same or a higher level, outside code fences. */
export function sectionOf(body: string, heading: string): string | undefined {
	const lines = body.split(/\r?\n/)
	const wanted = normalize(heading).toLowerCase()
	let fenced = false
	let start = -1
	for (const [index, line] of lines.entries()) {
		if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
		if (fenced) continue
		const match = /^(#{1,2})\s+(.*?)\s*#*\s*$/.exec(line)
		if (!match) continue
		if (start >= 0) return lines.slice(start, index).join('\n')
		if (match[1] === '##' && normalize(match[2] as string).toLowerCase() === wanted) start = index
	}
	return start >= 0 ? lines.slice(start).join('\n') : undefined
}

function statusOf(section: string, addition: Addition): Exclude<AdditionStatus, 'missing'> {
	const text = normalize(section)
	if (text === normalize(addition.current)) return 'current'
	return addition.retired.some((wording) => normalize(wording) === text) ? 'outdated' : 'edited'
}

/**
 * Where each addition stands in the two files it can be written to: the root `AGENTS.md` and the
 * global `~/.agents/AGENTS.md`. Read-only.
 */
export function diagnoseAdditions({ root, home, cli, additions = reportedAdditions }: DiagnoseAdditionsOptions): {
	additions: AdditionReport[]
	findings: BridgeFinding[]
} {
	const files = [
		{ path: 'AGENTS.md', at: join(root, 'AGENTS.md') },
		{ path: `~/${globalInstructions}`, at: join(home, globalInstructions) },
	].map(({ path, at }) => ({ path, body: existsSync(at) ? readFileSync(at, 'utf8') : '' }))
	const rows: AdditionReport[] = []
	const findings: BridgeFinding[] = []
	for (const addition of additions) {
		const found = files.flatMap(({ path, body }) => {
			const section = sectionOf(body, addition.heading)
			return section === undefined ? [] : [{ addition: addition.name, path, status: statusOf(section, addition) }]
		})
		rows.push(...(found.length ? found : [{ addition: addition.name, path: '', status: 'missing' as const }]))
		for (const { path, status } of found) {
			if (status !== 'outdated') continue
			const { detail, repair } = repairFor('addition-outdated')
			findings.push({ path, problem: 'addition-outdated', detail, repair: repair({ file: path }, cli) })
		}
	}
	return { additions: rows, findings }
}
